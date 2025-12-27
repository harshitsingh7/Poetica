
/**
 * Utility to generate a PNG image from poem text
 * Mimics the aesthetic of Poetica: parchment background, elegant fonts
 */

export const generatePoemImage = async (
  title: string,
  content: string,
  author: string = "",
  isDarkMode: boolean = false,
  isStory: boolean = false
): Promise<File> => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error("Could not create canvas context");

  // Standard Post: 1080x1350 | Story: 1080x1920
  const width = 1080;
  const height = isStory ? 1920 : 1350;
  canvas.width = width;
  canvas.height = height;

  // 1. Background (Parchment look)
  ctx.fillStyle = isDarkMode ? '#1a1816' : '#fdfbf7';
  ctx.fillRect(0, 0, width, height);
  
  // Subtle border
  ctx.strokeStyle = isDarkMode ? '#2c2824' : '#5c4d3c22';
  ctx.lineWidth = 40;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  // 2. Setup Typography
  const textColor = isDarkMode ? '#e6e0d4' : '#2e2a25';
  const accentColor = isDarkMode ? '#5c4d3c' : '#5c4d3c88';

  // Vertical offset adjustment for Story (centered vertically)
  const verticalOffset = isStory ? 200 : 0;

  // Title
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.font = 'bold 60px "Cinzel", serif';
  ctx.fillText(title.toUpperCase(), width / 2, 180 + verticalOffset);

  // Author
  if (author) {
    ctx.font = 'italic 40px "Cormorant Garamond", serif';
    ctx.fillStyle = isDarkMode ? '#a0988e' : '#5c4d3c';
    ctx.fillText(`— ${author}`, width / 2, 250 + verticalOffset);
  }

  // Divider line
  ctx.beginPath();
  ctx.moveTo(width / 2 - 100, 320 + verticalOffset);
  ctx.lineTo(width / 2 + 100, 320 + verticalOffset);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // 3. Body Text (Typewriter)
  ctx.textAlign = 'left';
  ctx.font = '32px "Special Elite", monospace';
  ctx.fillStyle = textColor;

  const margin = 120;
  const maxWidth = width - (margin * 2);
  const lineHeight = 45;
  let y = 420 + verticalOffset;

  const lines = content.split('\n');
  lines.forEach(line => {
    const words = line.split(' ');
    let currentLine = '';
    
    words.forEach(word => {
      const testLine = currentLine + word + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine.length > 0) {
        ctx.fillText(currentLine, margin, y);
        currentLine = word + ' ';
        y += lineHeight;
      } else {
        currentLine = testLine;
      }
    });
    ctx.fillText(currentLine, margin, y);
    y += lineHeight;
  });

  // 4. Branding at Bottom
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px "Cinzel", serif';
  ctx.fillStyle = accentColor;
  ctx.fillText("POETICA | THE POETS DEPARTMENT", width / 2, height - 100);

  // Convert to Blob then File
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `${title.replace(/\s+/g, '_')}.png`, { type: 'image/png' });
        resolve(file);
      } else {
        reject(new Error("Canvas to Blob conversion failed"));
      }
    }, 'image/png');
  });
};
