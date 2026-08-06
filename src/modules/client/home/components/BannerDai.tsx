import React from "react";
import Image from "next/image";
import Link from "next/link";

const BannerDai = () => {
  return (
    <div className="bg-cream-gradient">

    <div className="mx-auto max-w-[1200px]">
      <Link href="/post-property/create" className="block w-full">
        <div
          className="
            w-full
            relative
            aspect-[14/4]
          "
        >
          <Image
            src="/imgs/home/banner-dai.png"
            alt="Banner Dai"
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        </div>
      </Link>
    </div>
    </div>

  );
};

export default BannerDai;