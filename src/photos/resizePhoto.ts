/** Side of the square photo that's uploaded: sharp on cards, ~100 KB. */
export const PHOTO_SIZE = 600;

/**
 * Crops a picked photo to its centre square and shrinks it to a JPEG, on
 * the phone, before uploading. (iPhone HEIC photos arrive as JPEG when
 * picked through Safari's file input.)
 */
export const resizePhoto = async (file: Blob): Promise<Blob> => {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Math.min(PHOTO_SIZE, side);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Can't process photos on this device");
  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Couldn't resize"))),
      "image/jpeg",
      0.85,
    ),
  );
};
