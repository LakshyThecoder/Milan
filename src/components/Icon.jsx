import React from 'react';

export default function Icon({ name, size = 24, color = '000000', className = '', style = {} }) {
  // Using Icons8 iOS Glyphs
  // color should be hex without the hash, e.g., '0EA5E9'
  const formattedColor = color.replace('#', '');
  return (
    <img 
      src={`https://img.icons8.com/ios-glyphs/${size}/${formattedColor}/${name}.png`} 
      alt={name}
      style={{ width: size, height: size, ...style }}
      className={className}
    />
  );
}
