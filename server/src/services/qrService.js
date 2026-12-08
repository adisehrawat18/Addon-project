import QRCode from 'qrcode';

export async function generateTicketQrDataUrl(payload) {
  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 280,
    color: {
      dark: '#111111',
      light: '#FAF8F3',
    },
  });
}

export async function generateTicketQrSvg(payload) {
  return QRCode.toString(payload, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 180,
    color: {
      dark: '#111111',
      light: '#FFFFFF',
    },
  });
}
