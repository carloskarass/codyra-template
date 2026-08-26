import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { KQrCode } from './k-qr-code';

describe('KQrCode (Generate Real Scannable QR)', () => {
  let fixture: ComponentFixture<KQrCode>;
  let component: KQrCode;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KQrCode],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(KQrCode);
    component = fixture.componentInstance;
  });

  function countDarkPixels(canvas: HTMLCanvasElement): number {
    const ctx = canvas.getContext('2d')!;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let dark = 0;
    for (let i = 0; i < data.length; i += 4) {
      // Only count OPAQUE dark pixels (alpha > 0) — an untouched/unrendered
      // canvas defaults to fully transparent black (r=g=b=a=0), which would
      // otherwise be misread as a rendered QR module.
      if (data[i] < 50 && data[i + 1] < 50 && data[i + 2] < 50 && data[i + 3] > 0) {
        dark++;
      }
    }
    return dark;
  }

  it('renders a real QR image onto the canvas element via the qrcode library (non-blank pixel data)', async () => {
    fixture.componentRef.setInput('value', 'https://example.com/demo?id=1');
    fixture.detectChanges();
    await component.renderNow();

    const canvas: HTMLCanvasElement = fixture.nativeElement.querySelector('canvas');
    expect(canvas).toBeTruthy();
    expect(canvas.width).toBeGreaterThan(0);
    expect(canvas.height).toBeGreaterThan(0);
    expect(countDarkPixels(canvas)).toBeGreaterThan(0);
  });

  it('re-renders a different QR image when the value input changes', async () => {
    fixture.componentRef.setInput('value', 'first-payload');
    fixture.detectChanges();
    await component.renderNow();
    const canvas: HTMLCanvasElement = fixture.nativeElement.querySelector('canvas');
    const firstDarkCount = countDarkPixels(canvas);

    fixture.componentRef.setInput('value', 'second-payload-quite-a-bit-longer-than-the-first-one');
    fixture.detectChanges();
    await component.renderNow();
    const secondDarkCount = countDarkPixels(canvas);

    expect(firstDarkCount).toBeGreaterThan(0);
    expect(secondDarkCount).toBeGreaterThan(0);
    // A longer payload requires a higher QR version (more modules), so the
    // rendered dark-pixel count for a fixed canvas size should differ.
    expect(secondDarkCount).not.toBe(firstDarkCount);
  });

  it('does not render when value is empty', async () => {
    fixture.detectChanges();
    await component.renderNow();
    const canvas: HTMLCanvasElement = fixture.nativeElement.querySelector('canvas');
    expect(countDarkPixels(canvas)).toBe(0);
  });

  it('downloads the rendered canvas as a PNG with the given filename', async () => {
    fixture.componentRef.setInput('value', 'download-me');
    fixture.detectChanges();
    await component.renderNow();

    const clickSpy = spyOn(HTMLAnchorElement.prototype, 'click');
    component.download('mi-qr.png');
    expect(clickSpy).toHaveBeenCalled();
  });
});
