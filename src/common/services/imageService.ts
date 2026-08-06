import api from '@/config/api';

export interface ImageResponse {
  _id: string;
  filename: string;
  path: string;
  url: string;
  imageUrl: string;
  size: number;
  mimetype: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  originalName?: string;
  alt?: string;
  caption?: string;
}

const isImageCompressionSupported = (): boolean => {
  if (typeof window === "undefined") return false;
  return (
    typeof window.File !== "undefined" &&
    typeof window.Blob !== "undefined" &&
    typeof window.FileReader !== "undefined" &&
    !!document.createElement("canvas").getContext
  );
};

const compressionOptions = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1920,
  useWebWorker: true,
  preserveExif: true,
  initialQuality: 0.9,
  alwaysKeepResolution: true,
  fileType: 'image/jpeg',
};

const imageService = {
  compressImage: async (file: File, customOptions?: any): Promise<File> => {
    const supported = isImageCompressionSupported();
    if (!supported) {
      console.warn("Thiết bị hoặc trình duyệt không hỗ trợ nén ảnh. Trả về file gốc.");
      return file;
    }

    try {
      const isImage = file.type.startsWith('image/');
      if (!isImage) {
        console.warn('File không phải là ảnh:', file.type);
        return file;
      }

      if (file.size <= 1024 * 1024) {
        console.log('Ảnh đã nhỏ hơn 1MB, không cần nén:', (file.size / 1024 / 1024).toFixed(2), 'MB');
        return file;
      }

      console.log('Bắt đầu nén ảnh:', file.name, 'Kích thước gốc:', (file.size / 1024 / 1024).toFixed(2), 'MB');

      const imageCompression = (await import('browser-image-compression')).default;
      const options = {
        ...compressionOptions,
        ...customOptions,
        maxSizeMB: customOptions?.maxSizeMB || 1,
        initialQuality: customOptions?.initialQuality || 0.9,
      };

      let compressedFile;
      try {
        compressedFile = await imageCompression(file, options);
      } catch (compressError) {
        console.error('Lỗi khi nén ảnh lần đầu, thử lại với chất lượng thấp hơn:', compressError);
        options.initialQuality = 0.7;
        compressedFile = await imageCompression(file, options);
      }

      if (compressedFile.size > options.maxSizeMB * 1024 * 1024) {
        console.warn('Ảnh vẫn lớn sau khi nén lần đầu, thử nén lần hai với chất lượng thấp hơn');
        options.initialQuality = 0.5;
        options.maxWidthOrHeight = 1280;
        compressedFile = await imageCompression(compressedFile, options);
      }

      const newFile = new File([compressedFile], file.name, { type: 'image/jpeg' });
      console.log(
        'Nén ảnh hoàn tất:',
        '\nKích thước gốc:', (file.size / 1024 / 1024).toFixed(2), 'MB',
        '\nKích thước sau nén:', (newFile.size / 1024 / 1024).toFixed(2), 'MB',
        '\nTỷ lệ nén:', Math.round((1 - newFile.size / file.size) * 100) + '%'
      );
      return newFile;
    } catch (error) {
      console.error('Lỗi khi nén ảnh:', error);
      try {
        const imageCompression = (await import('browser-image-compression')).default;
        const emergencyOptions = {
          maxSizeMB: 0.8,
          maxWidthOrHeight: 1024,
          initialQuality: 0.4,
          useWebWorker: false,
        };
        const emergencyCompressed = await imageCompression(file, emergencyOptions);
        const emergencyFile = new File([emergencyCompressed], file.name, { type: 'image/jpeg' });
        console.log('Nén khẩn cấp thành công, kích thước mới:', (emergencyFile.size / 1024 / 1024).toFixed(2), 'MB');
        return emergencyFile;
      } catch (emergencyError) {
        console.error('Không thể nén ảnh trong chế độ khẩn cấp:', emergencyError);
        return file;
      }
    }
  },

  uploadImage: async (file: File, compress: boolean = true): Promise<ImageResponse> => {
    const formData = new FormData();

    try {
      let processedFile = file;
      if (compress) {
        processedFile = await imageService.compressImage(file);
      }

      if (processedFile.size > 10 * 1024 * 1024) {
        throw new Error('Kích thước file quá lớn (tối đa 10MB)');
      }

      formData.append('file', processedFile);

      const response = await api.post('/images/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });

      return response.data;
    } catch (error: any) {
      console.error("Lỗi upload ảnh:", error.response?.data || error.message);

      if (error.response?.status === 401) {
        throw new Error('Bạn cần đăng nhập để tải ảnh lên');
      }
      if (error.response?.status === 413) {
        throw new Error('File quá lớn. Vui lòng chọn ảnh nhỏ hơn 10MB');
      }
      if (error.response?.status === 400) {
        const msg = error.response?.data?.message || error.response?.data || 'File không hợp lệ';
        throw new Error(Array.isArray(msg) ? msg.join(', ') : msg);
      }
      if (error.response?.status === 500) {
        throw new Error('Lỗi server. Vui lòng thử lại sau');
      }
      throw error;
    }
  },

  uploadMultipleImages: async (files: File[], compress: boolean = true): Promise<ImageResponse[]> => {
    if (!files.length) {
      return [];
    }

    if (files.length > 10) {
      throw new Error('Chỉ có thể upload tối đa 10 ảnh một lần');
    }

    try {
      console.log(`Đang xử lý ${files.length} ảnh...`);

      const processedFiles = [];
      for (const file of files) {
        let processedFile = file;
        if (compress) {
          const compressionLevel = files.length > 5 ? 0.7 : 0.9;
          const maxSizeMB = files.length > 5 ? 0.8 : 1;
          processedFile = await imageService.compressImage(file, {
            initialQuality: compressionLevel,
            maxSizeMB: maxSizeMB,
            maxWidthOrHeight: files.length > 5 ? 1600 : 1920,
          });
        }

        if (processedFile.size > 10 * 1024 * 1024) {
          throw new Error(`File ${file.name} quá lớn (tối đa 10MB)`);
        }

        processedFiles.push(processedFile);
      }

      console.log(`Đã xử lý ${processedFiles.length} ảnh, bắt đầu tải lên...`);

      const uploadResults = [];
      const chunkSize = 3;

      for (let i = 0; i < processedFiles.length; i += chunkSize) {
        const chunk = processedFiles.slice(i, i + chunkSize);
        console.log(`Đang tải lên nhóm ảnh ${i / chunkSize + 1}/${Math.ceil(processedFiles.length / chunkSize)}...`);

        const formData = new FormData();
        chunk.forEach(file => {
          formData.append('files', file);
        });

        const response = await api.post('/images/upload-multiple', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 60000,
        });

        let chunkResults;
        if (typeof response.data === 'string') {
          try {
            chunkResults = JSON.parse(response.data);
          } catch (e) {
            console.error("Failed to parse response string as JSON:", e);
            throw new Error("Invalid response format from server");
          }
        } else {
          chunkResults = response.data;
        }

        if (!Array.isArray(chunkResults)) {
          if (chunkResults && typeof chunkResults === 'object' && Array.isArray(chunkResults.data)) {
            chunkResults = chunkResults.data;
          } else {
            console.error("Invalid response format:", chunkResults);
            throw new Error("Expected array of images but got: " + typeof chunkResults);
          }
        }

        const processedChunkResults = chunkResults.map((img: any, index: number) => {
          if (typeof img === 'string') {
            const pathOnly = img.replace(/^https?:\/\/[^\/]+/i, '');
            return {
              _id: `generated_${index}`,
              filename: `image_${index}.jpg`,
              path: pathOnly,
              url: pathOnly,
              size: 0,
              mimetype: 'image/jpeg',
              slug: `image_${index}`,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
          }

          if (!img || typeof img !== 'object') {
            console.error(`Image response ${index} is invalid:`, img);
            throw new Error(`Invalid image response at index ${index}`);
          }

          let url = null;
          if (img.url) url = img.url;
          else if (img.path) url = img.path;
          else if (img.location) url = img.location;
          else if (img.src) url = img.src;
          else if (img.data && img.data.url) url = img.data.url;

          if (!url || url === 'undefined') {
            console.error(`No valid URL found in image response ${index}:`, img);
            throw new Error(`Missing URL in image response at index ${index}`);
          }

          const urlString = String(url);
          const pathOnly = urlString.replace(/^https?:\/\/[^\/]+/i, '');

          return {
            ...img,
            url: pathOnly,
            _id: img._id || `generated_${index}`,
            filename: img.filename || `image_${index}.jpg`,
            path: img.path || pathOnly,
            size: img.size || 0,
            mimetype: img.mimetype || 'image/jpeg',
            slug: img.slug || `image_${index}`,
            createdAt: img.createdAt || new Date().toISOString(),
            updatedAt: img.updatedAt || new Date().toISOString(),
          };
        });

        uploadResults.push(...processedChunkResults);
      }

      console.log("Tất cả ảnh đã được tải lên thành công:", uploadResults.length);
      return uploadResults;
    } catch (error: any) {
      console.error('Lỗi upload ảnh:', error);

      if (error.response?.status === 401) {
        throw new Error('Bạn cần đăng nhập để tải ảnh lên');
      }
      if (error.response?.status === 413) {
        throw new Error('File quá lớn. Vui lòng chọn ảnh nhỏ hơn 10MB');
      }
      if (error.response?.status === 500) {
        throw new Error('Lỗi server. Vui lòng thử lại sau');
      }

      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.message;
      throw new Error(errorMsg || 'Lỗi khi xử lý upload ảnh');
    }
  },

  uploadEditorImage: async (file: File, compress: boolean = true): Promise<ImageResponse> => {
    const formData = new FormData();

    try {
      const processedFile = compress ? await imageService.compressImage(file) : file;
      formData.append('file', processedFile);

      const response = await api.post('/images/sunEditor', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error: any) {
      console.error("Error uploading editor image:", error);

      if (error.response?.status === 401) {
        throw new Error('Bạn cần đăng nhập để tải ảnh lên');
      }
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.message;
      throw new Error(errorMsg || 'Lỗi khi tải ảnh lên editor');
    }
  },

  getAllImages: async (): Promise<ImageResponse[]> => {
    const response = await api.get('/images');
    return response.data;
  },

  deleteImage: async (slug: string): Promise<any> => {
    const response = await api.delete(`/images/${slug}`);
    return response.data;
  },
};

export default imageService;
