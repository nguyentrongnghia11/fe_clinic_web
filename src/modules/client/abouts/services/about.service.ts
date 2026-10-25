import { ContactService, type SubmitContactPayload } from "@/modules/client/contacts/services/contact.service";


export const aboutService = {
  submitContact: (data: SubmitContactPayload) => ContactService.submit(data),
};

export default aboutService;
