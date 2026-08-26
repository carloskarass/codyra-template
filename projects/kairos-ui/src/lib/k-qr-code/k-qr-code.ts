import { AfterViewInit, Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import * as QRCode from 'qrcode';

/**
 * Thin standalone renderer that draws a REAL, scannable QR code image onto a
 * `<canvas>` element using the `qrcode` npm library — not a simulated/SVG
 * placeholder, `QRCode.toCanvas` performs an actual QR encode + render.
 *
 * Ported from KairAccessFrontEnd's `app-qr-canvas` (rendering behavior is
 * unchanged) so any project built on this template gets the same real QR
 * renderer without recreating it. `download()`/`share()` fold in the
 * canvas -> PNG logic that every KairAccess screen consuming the original
 * component had to reimplement on its own.
 */
@Component({
  selector: 'k-qr-code',
  standalone: true,
  templateUrl: './k-qr-code.html',
})
export class KQrCode implements AfterViewInit, OnChanges {
  @Input({ required: true }) value!: string;
  @Input() size = 220;

  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  ngAfterViewInit(): void {
    void this.renderNow();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value'] && !changes['value'].firstChange) {
      void this.renderNow();
    }
  }

  /** Public so callers/tests can await the async render completion. */
  async renderNow(): Promise<void> {
    if (!this.value || !this.canvasRef) return;
    try {
      await QRCode.toCanvas(this.canvasRef.nativeElement, this.value, { width: this.size });
    } catch (err) {
      console.error('k-qr-code: failed to render QR code', err);
    }
  }

  /** Exposes the underlying canvas element for download/share consumers. */
  getCanvas(): HTMLCanvasElement | null {
    return this.canvasRef?.nativeElement ?? null;
  }

  /**
   * Uses the native Web Share API when the browser supports sharing the QR
   * image file, falling back to a direct canvas download otherwise.
   */
  async share(filename = 'qr-codigo.png', shareTitle = 'Código QR', shareText = ''): Promise<void> {
    const canvas = this.getCanvas();
    if (!canvas) return;

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return;
    const file = new File([blob], filename, { type: 'image/png' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: shareTitle, text: shareText });
      return;
    }
    this.download(filename);
  }

  /** Downloads the rendered QR as a PNG file. */
  download(filename = 'qr-codigo.png'): void {
    const canvas = this.getCanvas();
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  }
}
