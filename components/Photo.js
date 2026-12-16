export default function Photo({ name, alt, sizes = '50vw', className = '', eager = false, pos, w = 1440, h = 768, ...rest }) {
  return (
    // Local, pre-optimised WebP files; next/image optimisation is off by configuration.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/img/${name}.webp`} srcSet={`/img/${name}-s.webp 760w, /img/${name}.webp 1440w`} sizes={sizes} alt={alt}
      width={w} height={h} loading={eager ? 'eager' : 'lazy'} decoding="async" className={className}
      style={pos ? { objectPosition: pos } : undefined} {...rest} />
  );
}
