import Image from 'next/image';

/** Capa da viagem: foto local otimizada pelo next/image; URL externa cai num <img> simples. */
export function TripCover({ src, alt, priority = false, sizes }: { src: string | null; alt: string; priority?: boolean; sizes: string }) {
  if (!src) return <div className="absolute inset-0 bg-gradient-to-br from-c2 via-c3 to-c1" />;
  if (src.startsWith('/')) {
    return <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />;
  }
  // eslint-disable-next-line @next/next/no-img-element -- capa externa cadastrada pela agência
  return <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" />;
}
