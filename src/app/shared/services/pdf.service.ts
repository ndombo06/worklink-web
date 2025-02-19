import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Injectable({
  providedIn: 'root',
})
export class PDFService {
  async generatePDF(elementId: string, filename: string): Promise<void> {
    try {
      const element = document.getElementById(elementId);
      if (!element) throw new Error('Element not found');

      // Save original scroll position and styles
      const originalScrollPosition = window.pageYOffset;
      const originalStyles = {
        height: element.style.height,
        overflow: element.style.overflow,
        position: element.style.position,
      };

      // Set up dimensions
      const pageWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const margins = 10; // margins in mm
      const contentWidth = pageWidth - margins * 2;
      const contentHeight = pageHeight - margins * 2;

      // Prepare element for capture
      Object.assign(element.style, {
        height: 'auto',
        overflow: 'visible',
        position: 'relative',
      });

      const canvas = await html2canvas(element, {
        scale: 2,
        logging: false,
        useCORS: true,
      });

      // Restore original styles
      Object.assign(element.style, originalStyles);
      window.scrollTo(0, originalScrollPosition);

      // Calculate dimensions
      const imgWidth = contentWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png');

      let heightLeft = imgHeight;
      let position = margins; // Start with top margin
      let pageNumber = 1;

      while (heightLeft > 0) {
        // Add image with clipping for each page
        pdf.addImage(
          imgData,
          'PNG',
          margins,
          position,
          imgWidth,
          imgHeight,
          '',
          'FAST'
        );

        heightLeft -= contentHeight;

        if (heightLeft > 0) {
          pdf.addPage();
          pageNumber++;
          // Move position upward by the height of content area
          position -= contentHeight;
        }
      }

      pdf.save(`${filename}-${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error('PDF generation failed:', error);
      throw error;
    }
  }
}
