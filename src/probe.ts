import { showQrCode } from './share/qr';

// Only an extra: the device test itself must also run where modules do not.
const text = (document.getElementById('copy') as HTMLTextAreaElement).value;
showQrCode(document.getElementById('qr')!, `Zoo Gerätetest\n${text}`).then(() => {
  document.getElementById('qr-section')!.hidden = false;
}, console.warn);
