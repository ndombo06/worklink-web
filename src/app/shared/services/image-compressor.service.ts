import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ImageCompressorService {
  async compressImage(file: File, maxSizeInMB: number = 1): Promise<File> {
    const image = await this.createImage(file);
    const canvas = document.createElement('canvas');
    let width = image.width;
    let height = image.height;

    // Maintain aspect ratio while scaling down if needed
    if (width > 1920) {
      height = Math.round((height * 1920) / width);
      width = 1920;
    }

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, 0, 0, width, height);

    let quality = 0.7; // Start with 70% quality
    let compressedFile = await this.canvasToFile(canvas, file.name, 'image/jpeg', quality);

    // Gradually reduce quality until file size is under maxSizeInMB
    while (compressedFile.size > maxSizeInMB * 1024 * 1024 && quality > 0.1) {
      quality -= 0.1;
      compressedFile = await this.canvasToFile(canvas, file.name, 'image/jpeg', quality);
    }

    return compressedFile;
  }

  private createImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = URL.createObjectURL(file);
    });
  }

  private canvasToFile(canvas: HTMLCanvasElement, fileName: string, fileType: string, quality: number): Promise<File> {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(new File([blob!], fileName, { type: fileType }));
      }, fileType, quality);
    });
  }
}
