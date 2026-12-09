// State aplikasi
let photos = [];
const LOGO_LEFT_SRC = 'Logo TA.jpg';
const LOGO_RIGHT_SRC = 'Logo TIF.jpg';

// Elemen DOM
const photoInput = document.getElementById('photoInput');
const clearBtn = document.getElementById('clearBtn');
const generatePdfBtn = document.getElementById('generatePdfBtn');
const generateDocxBtn = document.getElementById('generateDocxBtn');
const applyAllLabelsBtn = document.getElementById('applyAllLabelsBtn');
const defaultLabelInput = document.getElementById('defaultLabelInput');
const previewContainer = document.getElementById('previewContainer');
const pageCounter = document.getElementById('pageCounter');

const metaInputs = [
  'inputProyek', 'inputKontrak', 'inputSP',
  'inputDistrict', 'inputLokasi', 'inputPelaksana'
];

metaInputs.forEach(id => {
  document.getElementById(id).addEventListener('input', renderPreview);
});

photoInput.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files);
  if (!files.length) return;

  const defaultLabel = defaultLabelInput.value.trim() || 'J-BC-TR-0.4';

  for (const file of files) {
    const photoObj = await readImageFile(file, defaultLabel);
    photos.push(photoObj);
  }

  photoInput.value = '';
  renderPreview();
});

function readImageFile(file, defaultLabel) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          id: crypto.randomUUID(),
          dataUrl: e.target.result,
          label: defaultLabel,
          width: img.width,
          height: img.height
        });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

applyAllLabelsBtn.addEventListener('click', () => {
  const newLabel = defaultLabelInput.value.trim();
  photos.forEach(p => p.label = newLabel);
  renderPreview();
});

clearBtn.addEventListener('click', () => {
  if (confirm('Hapus semua foto yang telah diunggah?')) {
    photos = [];
    renderPreview();
  }
});

// Generate PDF langsung dari preview A4
generatePdfBtn.addEventListener('click', () => {
  if (photos.length === 0) {
    alert('Silakan upload minimal 1 foto terlebih dahulu.');
    return;
  }
  const meta = getMetadata();
  const originalTitle = document.title;
  document.title = `LAMPIRAN_EVIDEN_${meta.lokasi.replace(/[^a-zA-Z0-9]/g, '_') || 'PEKERJAAN'}`;
  window.print();
  document.title = originalTitle;
});

function getMetadata() {
  return {
    proyek: document.getElementById('inputProyek').value,
    kontrak: document.getElementById('inputKontrak').value,
    sp: document.getElementById('inputSP').value,
    district: document.getElementById('inputDistrict').value,
    lokasi: document.getElementById('inputLokasi').value,
    pelaksana: document.getElementById('inputPelaksana').value
  };
}

// Render Pratinjau Halaman (9 foto per halaman, grid 3x3 dengan kolom pemisah)
function renderPreview() {
  const meta = getMetadata();
  const perPage = 9;
  const totalPages = Math.max(1, Math.ceil(photos.length / perPage));

  pageCounter.textContent = `Total: ${photos.length} Foto (${totalPages} Halaman)`;
  previewContainer.innerHTML = '';

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const pagePhotos = photos.slice(pageIdx * perPage, (pageIdx + 1) * perPage);
    const pageEl = document.createElement('div');
    pageEl.className = 'a4-page';

    const leftLogoHtml = `<img src="${escapeHtml(LOGO_LEFT_SRC)}" alt="Logo TA" class="max-h-10 mx-auto object-contain">`;
    const rightLogoHtml = `<img src="${escapeHtml(LOGO_RIGHT_SRC)}" alt="Logo TIF" class="max-h-10 mx-auto object-contain">`;

    let html = `
      <table class="header-top-table">
        <tr>
          <td style="width: 22%; text-align: center; height: 46px;">${leftLogoHtml}</td>
          <td style="width: 56%; text-align: center; font-weight: bold; font-size: 12pt;">LAMPIRAN EVIDEN PEKERJAAN</td>
          <td style="width: 22%; text-align: center;">${rightLogoHtml}</td>
        </tr>
      </table>

      <table class="meta-table">
        <tr>
          <td style="width: 20%; font-weight: bold;">PROYEK</td>
          <td style="width: 80%;">: ${escapeHtml(meta.proyek)}</td>
        </tr>
        <tr>
          <td style="font-weight: bold;">KONTRAK</td>
          <td>: ${escapeHtml(meta.kontrak)}</td>
        </tr>
        <tr>
          <td style="font-weight: bold;">SURAT PESANAN</td>
          <td>: ${escapeHtml(meta.sp)}</td>
        </tr>
        <tr>
          <td style="font-weight: bold;">DISTRICT</td>
          <td>: ${escapeHtml(meta.district)}</td>
        </tr>
        <tr>
          <td style="font-weight: bold;">LOKASI</td>
          <td>: ${escapeHtml(meta.lokasi)}</td>
        </tr>
        <tr class="pelaksana-row">
          <td style="font-weight: bold;">PELAKSANA</td>
          <td>: ${escapeHtml(meta.pelaksana)}</td>
        </tr>
      </table>
    `;

    html += `<table class="photo-grid">
      <colgroup>
        <col style="width: 31.66%;">
        <col style="width: 2.5%;">
        <col style="width: 31.66%;">
        <col style="width: 2.5%;">
        <col style="width: 31.66%;">
      </colgroup>
    `;

    for (let row = 0; row < 3; row++) {
      // Baris Label
      html += `<tr>`;
      for (let col = 0; col < 3; col++) {
        const idx = row * 3 + col;
        const item = pagePhotos[idx];
        if (item) {
          html += `
            <td class="photo-cell-bordered label-cell">
              <input type="text" 
                value="${escapeHtml(item.label)}" 
                data-id="${item.id}"
                class="photo-label-input w-full text-center bg-transparent font-bold focus:bg-yellow-50 focus:outline-none"
                style="font-family: 'Calibri', sans-serif;"
                title="Klik untuk mengedit label foto ini">
            </td>
          `;
        } else {
          html += `<td class="photo-cell-bordered label-cell text-slate-300">-</td>`;
        }

        if (col < 2) {
          html += `<td class="photo-spacer-col"></td>`;
        }
      }
      html += `</tr>`;

      // Baris Gambar
      html += `<tr>`;
      for (let col = 0; col < 3; col++) {
        const idx = row * 3 + col;
        const item = pagePhotos[idx];
        if (item) {
          html += `
            <td class="photo-cell-bordered img-cell group">
              <img src="${item.dataUrl}" alt="Eviden">
              <button data-remove-id="${item.id}" 
                class="no-print remove-photo-btn hidden group-hover:block absolute top-1 right-1 bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded shadow font-sans">
                Hapus
              </button>
            </td>
          `;
        } else {
          html += `<td class="photo-cell-bordered img-cell text-slate-200 text-xs"></td>`;
        }

        if (col < 2) {
          html += `<td class="photo-spacer-col"></td>`;
        }
      }
      html += `</tr>`;

      if (row < 2) {
        html += `
          <tr style="height: 6px;">
            <td style="border:none;"></td>
            <td style="border:none;"></td>
            <td style="border:none;"></td>
            <td style="border:none;"></td>
            <td style="border:none;"></td>
          </tr>
        `;
      }
    }
    html += `</table>`;

    pageEl.innerHTML = html;
    previewContainer.appendChild(pageEl);
  }

  document.querySelectorAll('.photo-label-input').forEach(input => {
    input.addEventListener('input', (e) => {
      const id = e.target.getAttribute('data-id');
      const target = photos.find(p => p.id === id);
      if (target) target.label = e.target.value;
    });
  });

  document.querySelectorAll('.remove-photo-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = e.target.getAttribute('data-remove-id');
      photos = photos.filter(p => p.id !== id);
      renderPreview();
    });
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function fetchImageAsUint8Array(src) {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`Gagal memuat file logo: ${src}`);
  const buffer = await response.arrayBuffer();
  return new Uint8Array(buffer);
}

// Generate DOCX
generateDocxBtn.addEventListener('click', async () => {
  if (photos.length === 0) {
    alert('Silakan upload minimal 1 foto terlebih dahulu.');
    return;
  }

  generateDocxBtn.disabled = true;
  generateDocxBtn.textContent = 'Memproses DOCX...';

  try {
    const {
      Document, Packer, Paragraph, Table, TableRow, TableCell,
      WidthType, AlignmentType, TextRun, ImageRun, BorderStyle,
      VerticalAlign, PageBreak
    } = window.docx;

    const meta = getMetadata();
    const perPage = 9;
    const totalPages = Math.ceil(photos.length / perPage);

    const [leftLogoBytes, rightLogoBytes] = await Promise.all([
      fetchImageAsUint8Array(LOGO_LEFT_SRC).catch(() => null),
      fetchImageAsUint8Array(LOGO_RIGHT_SRC).catch(() => null)
    ]);

    const nilBorder = { style: BorderStyle.NIL, size: 0, color: "auto" };
    const solidBorder = { style: BorderStyle.SINGLE, size: 6, color: "000000" };
    const thickBottom = { style: BorderStyle.SINGLE, size: 12, color: "000000" };

    const tableNoDefaultBorders = {
      top: nilBorder, bottom: nilBorder, left: nilBorder, right: nilBorder,
      insideHorizontal: nilBorder, insideVertical: nilBorder
    };

    const noBorders = { top: nilBorder, bottom: nilBorder, left: nilBorder, right: nilBorder };
    const bottomOnlyBorder = { top: nilBorder, bottom: thickBottom, left: nilBorder, right: nilBorder };
    const pelaksanaBorder = { top: nilBorder, bottom: solidBorder, left: nilBorder, right: nilBorder };
    const fullBoxBorder = { top: solidBorder, bottom: solidBorder, left: solidBorder, right: solidBorder };
    const spacerCellBorder = { top: nilBorder, bottom: nilBorder, left: solidBorder, right: solidBorder };

    const docChildren = [];

    for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
      const pagePhotos = photos.slice(pageIdx * perPage, (pageIdx + 1) * perPage);

      const leftLogoRun = leftLogoBytes
        ? [new ImageRun({ data: leftLogoBytes, transformation: { width: 95, height: 32 } })]
        : [new TextRun({ text: "", bold: true, size: 20, font: "Calibri" })];

      const rightLogoRun = rightLogoBytes
        ? [new ImageRun({ data: rightLogoBytes, transformation: { width: 95, height: 32 } })]
        : [new TextRun({ text: "", bold: true, size: 20, font: "Calibri" })];

      const headerTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: tableNoDefaultBorders,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 22, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.CENTER,
                borders: bottomOnlyBorder,
                children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: leftLogoRun })]
              }),
              new TableCell({
                width: { size: 56, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.CENTER,
                borders: bottomOnlyBorder,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 60 },
                    children: [new TextRun({ text: "LAMPIRAN EVIDEN PEKERJAAN", bold: true, size: 24, font: "Calibri" })]
                  })
                ]
              }),
              new TableCell({
                width: { size: 22, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.CENTER,
                borders: bottomOnlyBorder,
                children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: rightLogoRun })]
              })
            ]
          }),
          ...createMetaRow("PROYEK", meta.proyek, noBorders),
          ...createMetaRow("KONTRAK", meta.kontrak, noBorders),
          ...createMetaRow("SURAT PESANAN", meta.sp, noBorders),
          ...createMetaRow("DISTRICT", meta.district, noBorders),
          ...createMetaRow("LOKASI", meta.lokasi, noBorders),
          ...createMetaRow("PELAKSANA", meta.pelaksana, pelaksanaBorder),
        ]
      });

      docChildren.push(headerTable);
      docChildren.push(new Paragraph({ spacing: { before: 60, after: 60 }, children: [] }));

      const gridRows = [];
      for (let row = 0; row < 3; row++) {
        const labelCells = [];
        const imageCells = [];

        for (let col = 0; col < 3; col++) {
          const idx = row * 3 + col;
          const item = pagePhotos[idx];

          labelCells.push(
            new TableCell({
              width: { size: 31.66, type: WidthType.PERCENTAGE },
              verticalAlign: VerticalAlign.CENTER,
              borders: fullBoxBorder,
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 25, after: 25 },
                  children: [
                    new TextRun({
                      text: item ? item.label : "",
                      bold: true,
                      size: 19,
                      font: "Calibri"
                    })
                  ]
                })
              ]
            })
          );

          if (item) {
            const scaled = fitAspectRatio(item.width, item.height, 158, 198);
            imageCells.push(
              new TableCell({
                width: { size: 31.66, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.CENTER,
                borders: fullBoxBorder,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 35, after: 35 },
                    children: [
                      new ImageRun({
                        data: dataUrlToUint8Array(item.dataUrl),
                        transformation: { width: scaled.width, height: scaled.height }
                      })
                    ]
                  })
                ]
              })
            );
          } else {
            imageCells.push(
              new TableCell({
                width: { size: 31.66, type: WidthType.PERCENTAGE },
                verticalAlign: VerticalAlign.CENTER,
                borders: fullBoxBorder,
                children: [new Paragraph({ spacing: { before: 1350, after: 1350 }, children: [] })]
              })
            );
          }

          if (col < 2) {
            labelCells.push(
              new TableCell({
                width: { size: 2.5, type: WidthType.PERCENTAGE },
                borders: spacerCellBorder,
                children: [new Paragraph({ children: [] })]
              })
            );
            imageCells.push(
              new TableCell({
                width: { size: 2.5, type: WidthType.PERCENTAGE },
                borders: spacerCellBorder,
                children: [new Paragraph({ children: [] })]
              })
            );
          }
        }

        gridRows.push(new TableRow({ children: labelCells }));
        gridRows.push(new TableRow({ children: imageCells }));

        if (row < 2) {
          const gapCells = [31.66, 2.5, 31.66, 2.5, 31.66].map(w =>
            new TableCell({
              width: { size: w, type: WidthType.PERCENTAGE },
              borders: noBorders,
              children: [new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "", size: 4 })] })]
            })
          );
          gridRows.push(new TableRow({ children: gapCells }));
        }
      }

      const photoTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: tableNoDefaultBorders,
        rows: gridRows
      });

      docChildren.push(photoTable);

      if (pageIdx < totalPages - 1) {
        docChildren.push(new Paragraph({ children: [new PageBreak()] }));
      }
    }

    const doc = new Document({
      styles: {
        default: {
          document: {
            run: {
              font: "Calibri",
              size: 20
            }
          }
        }
      },
      sections: [{
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 567, right: 567, bottom: 567, left: 567 }
          }
        },
        children: docChildren
      }]
    });

    const blob = await Packer.toBlob(doc);
    const fileName = `LAMPIRAN_EVIDEN_${meta.lokasi.replace(/[^a-zA-Z0-9]/g, '_') || 'PEKERJAAN'}.docx`;
    saveAs(blob, fileName);

  } catch (err) {
    console.error(err);
    alert('Terjadi kesalahan saat membuat DOCX: ' + err.message);
  } finally {
    generateDocxBtn.disabled = false;
    generateDocxBtn.innerHTML = '<span>Generate DOCX</span>';
  }
});

function createMetaRow(label, value, borderStyle) {
  const { TableRow, TableCell, Paragraph, TextRun, WidthType, VerticalAlign } = window.docx;
  return [
    new TableRow({
      children: [
        new TableCell({
          width: { size: 22, type: WidthType.PERCENTAGE },
          verticalAlign: VerticalAlign.CENTER,
          borders: borderStyle,
          children: [
            new Paragraph({
              spacing: { before: 20, after: 60 },
              children: [new TextRun({ text: label, bold: true, size: 19, font: "Calibri" })]
            })
          ]
        }),
        new TableCell({
          width: { size: 78, type: WidthType.PERCENTAGE },
          columnSpan: 2,
          verticalAlign: VerticalAlign.CENTER,
          borders: borderStyle,
          children: [
            new Paragraph({
              spacing: { before: 20, after: 60 },
              children: [new TextRun({ text: `: ${value}`, size: 19, font: "Calibri" })]
            })
          ]
        })
      ]
    })
  ];
}

function dataUrlToUint8Array(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function fitAspectRatio(srcW, srcH, maxW, maxH) {
  const ratio = Math.min(maxW / srcW, maxH / srcH);
  return {
    width: Math.round(srcW * ratio),
    height: Math.round(srcH * ratio)
  };
}

renderPreview();