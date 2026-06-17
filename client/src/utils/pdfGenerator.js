import { jsPDF } from 'jspdf';
import collegeLogoImg from './college_logo.jpeg';
import nationalEmblemImg from './national_emblem.jpeg';

// Helper: compress an image via canvas (max 300px width, JPEG 0.8 or PNG)
function compressImage(base64, keepPng = false) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const MAX_W = 300;
            let w = img.width;
            let h = img.height;
            if (w > MAX_W) {
                h = Math.round(h * (MAX_W / w));
                w = MAX_W;
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const format = keepPng ? 'image/png' : 'image/jpeg';
            const quality = keepPng ? undefined : 0.8;
            resolve(canvas.toDataURL(format, quality));
        };
        img.onerror = () => resolve(base64); // fallback to original
        img.src = base64;
    });
}

// Helper: load image safely as base64 without canvas-tainting CORS errors
// keepPng = true preserves PNG format (for transparency); otherwise compresses to JPEG 0.8
async function safeLoadImage(src, fallbackImport, keepPng = false) {
    async function loadFromUrl(url) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Fetch status: ${response.status}`);
        const blob = await response.blob();
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(blob);
        });
    }

    try {
        let base64 = await loadFromUrl(src);
        if (base64) return compressImage(base64, keepPng);
    } catch (e) {
        console.warn(`Failed to fetch image from ${src}, trying fallback:`, e);
    }

    if (fallbackImport) {
        try {
            let base64 = await loadFromUrl(fallbackImport);
            if (base64) return compressImage(base64, keepPng);
        } catch (err) {
            console.error('Fallback load failed:', err);
        }
    }
    return null;
}

// Helper: generate base64 official round college seal with GoI emblem in center
async function generateStampBase64(emblemBase64) {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const size = 300;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const cx = size / 2;
        const cy = size / 2;
        const r = size / 2 - 15;

        // Draw outer ring
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, 2 * Math.PI);
        ctx.strokeStyle = '#2b4c7e';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Draw inner ring
        ctx.beginPath();
        ctx.arc(cx, cy, r - 8, 0, 2 * Math.PI);
        ctx.strokeStyle = '#2b4c7e';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Draw top curved text: Government Engineering College
        ctx.font = 'bold 12px "Helvetica Neue", Helvetica, Arial, sans-serif';
        ctx.fillStyle = '#2b4c7e';
        ctx.textAlign = 'center';
        
        const topText = 'GOVERNMENT ENGINEERING COLLEGE';
        const topRadius = r - 20;
        const topStartAngle = -Math.PI - 0.25;
        const topAngleSpan = Math.PI * 0.95;
        for (let i = 0; i < topText.length; i++) {
            const angle = topStartAngle + (i / (topText.length - 1)) * topAngleSpan;
            ctx.save();
            ctx.translate(cx + topRadius * Math.cos(angle), cy + topRadius * Math.sin(angle));
            ctx.rotate(angle + Math.PI / 2);
            ctx.fillText(topText[i], 0, 0);
            ctx.restore();
        }

        // Draw bottom curved text: Modasa, Dist. Aravalli
        const bottomText = 'MODASA, DIST. ARAVALLI';
        const bottomRadius = r - 20;
        const bottomStartAngle = 0.25;
        const bottomAngleSpan = Math.PI * 0.55;
        for (let i = 0; i < bottomText.length; i++) {
            const angle = bottomStartAngle + (i / (bottomText.length - 1)) * bottomAngleSpan;
            ctx.save();
            ctx.translate(cx + bottomRadius * Math.cos(angle), cy + bottomRadius * Math.sin(angle));
            ctx.rotate(angle - Math.PI / 2);
            ctx.fillText(bottomText[i], 0, 0);
            ctx.restore();
        }

        // Draw emblem image in the center, tinted blue
        if (emblemBase64) {
            const img = new Image();
            img.onload = () => {
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = 90;
                tempCanvas.height = 115;
                const tempCtx = tempCanvas.getContext('2d');
                tempCtx.drawImage(img, 0, 0, 90, 115);
                tempCtx.globalCompositeOperation = 'source-in';
                tempCtx.fillStyle = '#2b4c7e';
                tempCtx.fillRect(0, 0, 90, 115);

                ctx.drawImage(tempCanvas, cx - 45, cy - 57);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
            img.onerror = () => {
                ctx.font = 'bold 16px sans-serif';
                ctx.fillText('GEC SEAL', cx, cy);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
            img.src = emblemBase64;
        } else {
            ctx.font = 'bold 16px sans-serif';
            ctx.fillText('GEC SEAL', cx, cy);
            resolve(canvas.toDataURL('image/jpeg', 0.8));
        }
    });
}

// ---------------------------------------------------------------------------
// MAIN: Generate Bonafide Certificate PDF
// ---------------------------------------------------------------------------
export const generateCertificatePDF = async (request, studentInfo, settings = {}) => {
    // A4 dimensions: 210 x 297 mm
    const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginL = 24;

    // ── Load High Resolution Assets ──
    const logoBase64 = await safeLoadImage('/images/college_logo.png', collegeLogoImg);
    const emblemBase64 = await safeLoadImage('/images/national_emblem.png', nationalEmblemImg);
    const signBase64 = await safeLoadImage('/images/sign.png', null, true); // keep PNG for transparency

    // ── Border (Double line with Navy color and Corner Flourishes) ──
    doc.setDrawColor(10, 29, 55); // Deep midnight blue (#0A1D37)
    doc.setLineWidth(1.0);
    doc.rect(12, 12, pageWidth - 24, pageHeight - 24);

    doc.setLineWidth(0.3);
    doc.rect(14, 14, pageWidth - 28, pageHeight - 28);

    // Corner decorative flourishes
    const drawCorners = () => {
        doc.setLineWidth(0.4);
        const len = 6;
        const offset = 4;

        // Top-left corner lines
        doc.line(14 + offset, 14, 14 + offset + len, 14);
        doc.line(14, 14 + offset, 14, 14 + offset + len);

        // Top-right corner lines
        doc.line(pageWidth - 14 - offset, 14, pageWidth - 14 - offset - len, 14);
        doc.line(pageWidth - 14, 14 + offset, pageWidth - 14, 14 + offset + len);

        // Bottom-left corner lines
        doc.line(14 + offset, pageHeight - 14, 14 + offset + len, pageHeight - 14);
        doc.line(14, pageHeight - 14 - offset, 14, pageHeight - 14 - offset - len);

        // Bottom-right corner lines
        doc.line(pageWidth - 14 - offset, pageHeight - 14, pageWidth - 14 - offset - len, pageHeight - 14);
        doc.line(pageWidth - 14, pageHeight - 14 - offset, pageWidth - 14, pageHeight - 14 - offset - len);
    };
    drawCorners();

    // ── Header Section ──
    // Left side: Monochrome College Logo
    if (logoBase64) {
        doc.addImage(logoBase64, 'JPEG', 18, 18, 22, 22);
    }

    // Right side: Satyamev Jayate emblem
    if (emblemBase64) {
        doc.addImage(emblemBase64, 'JPEG', pageWidth - 36, 18, 18, 22);
    }

    // Center header text
    doc.setTextColor(10, 29, 55); // Deep midnight blue
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('GOVERNMENT ENGINEERING COLLEGE', pageWidth / 2, 25, { align: 'center' });

    doc.setTextColor(28, 28, 28); // Dark charcoal
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('Shamlaji Road, MODASA - 383315, Dist. Sabarkantha', pageWidth / 2, 31, { align: 'center' });
    doc.text('Phone: 02774-242633/242634', pageWidth / 2, 36, { align: 'center' });

    // Divider line with a diamond in the center
    doc.setDrawColor(10, 29, 55);
    doc.setLineWidth(0.4);
    const cx = pageWidth / 2;
    doc.line(24, 42, cx - 8, 42);
    doc.line(cx + 8, 42, pageWidth - 24, 42);

    doc.setFillColor(10, 29, 55);
    doc.triangle(cx - 3, 42, cx, 40, cx + 3, 42, 'F');
    doc.triangle(cx - 3, 42, cx, 44, cx + 3, 42, 'F');

    // ── Certificate Title ──
    const titleY = 56;
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(10, 29, 55);
    doc.text('BONAFIDE CERTIFICATE', pageWidth / 2, titleY, { align: 'center' });

    // Title underline
    const titleWidth = doc.getTextWidth('BONAFIDE CERTIFICATE');
    doc.setLineWidth(0.6);
    doc.line(pageWidth / 2 - titleWidth / 2, titleY + 1.5, pageWidth / 2 + titleWidth / 2, titleY + 1.5);

    // ── Body Section (Dynamic Fields) ──
    const studentName = (studentInfo?.name || 'Student Name').toUpperCase();
    const enrollmentId = studentInfo?.enrollmentId || 'ENROLLMENT_ID';
    const branch = (studentInfo?.department || 'INFORMATION TECHNOLOGY').toUpperCase();
    const semester = request?.semester || 'Semester';
    const fatherName = (request?.fatherName || 'Father Name').toUpperCase();
    const reason = request?.reason || 'educational purposes';
    const gender = (studentInfo?.gender || '').toLowerCase();

    // Dynamic pronouns
    const salutation = gender === 'female' || gender === 'f' ? 'Ms. ' : 'Mr. ';
    const parentPrefix = gender === 'female' || gender === 'f' ? 'Daughter of ' : 'Son of ';
    const possessivePronoun = gender === 'female' || gender === 'f' ? 'Her' : 'His';
    const pronounSubject = gender === 'female' || gender === 'f' ? 'she' : 'he';

    // Academic Year determination
    const now = new Date();
    const currentYear = now.getFullYear();
    const acadYear = settings?.academicYear
        || `${currentYear}-${(currentYear + 1).toString().slice(-2)}`;

    // Study year from semester
    const semInt = parseInt(semester, 10);
    let studyYear = '1st';
    if (!isNaN(semInt)) {
        const yr = Math.ceil(semInt / 2);
        const suffix = yr === 1 ? 'st' : yr === 2 ? 'nd' : yr === 3 ? 'rd' : 'th';
        studyYear = `${yr}${suffix}`;
    }

    doc.setFontSize(12);
    doc.setTextColor(28, 28, 28);
    let y = 72;
    const lineH = 8.5;

    // Line 1: certification intro
    doc.setFont('helvetica', 'normal');
    doc.text('This is to certify that', marginL, y);
    y += lineH;

    // Line 2: Student Name
    doc.text(salutation, marginL, y);
    const salutationW = doc.getTextWidth(salutation);
    doc.setFont('helvetica', 'bold');
    doc.text(studentName, marginL + salutationW, y);
    y += lineH;

    // Line 3: Father's Name
    doc.setFont('helvetica', 'normal');
    doc.text(parentPrefix, marginL, y);
    const parentPrefixW = doc.getTextWidth(parentPrefix);
    doc.setFont('helvetica', 'bold');
    doc.text(fatherName, marginL + parentPrefixW, y);
    y += lineH;

    // Line 4: Bonafide statement
    doc.setFont('helvetica', 'normal');
    doc.text('is / was a bonafide student of this college during the academic year ', marginL, y);
    y += lineH;
    doc.setFont('helvetica', 'bold');
    doc.text(acadYear + '.', marginL, y);
    y += lineH * 1.5;

    // Line 5: Studying Semester details
    doc.setFont('helvetica', 'normal');
    doc.text('Studying in ', marginL, y);
    const studyingW = doc.getTextWidth('Studying in ');
    doc.setFont('helvetica', 'bold');
    doc.text(`B.E. ${studyYear} Year, Semester ${semester}`, marginL + studyingW, y);
    y += lineH;

    // Line 6: Branch/Department
    doc.setFont('helvetica', 'normal');
    doc.text('Branch: ', marginL, y);
    const branchLabelW = doc.getTextWidth('Branch: ');
    doc.setFont('helvetica', 'bold');
    doc.text(branch, marginL + branchLabelW, y);
    // Draw underline below branch text
    const branchTextW = doc.getTextWidth(branch);
    doc.setLineWidth(0.35);
    doc.line(marginL + branchLabelW, y + 1.2, marginL + branchLabelW + branchTextW, y + 1.2);
    y += lineH * 1.5;

    // Line 7: Enrollment Number
    doc.setFont('helvetica', 'normal');
    doc.text(`${possessivePronoun} Enrollment No. is `, marginL, y);
    const enrW = doc.getTextWidth(`${possessivePronoun} Enrollment No. is `);
    doc.setFont('helvetica', 'bold');
    doc.text(enrollmentId, marginL + enrW, y);
    y += lineH * 1.5;

    // Line 8: Character statement
    doc.setFont('helvetica', 'normal');
    doc.text(`To the best of my knowledge, ${pronounSubject} bears a good moral character.`, marginL, y);
    y += lineH * 1.5;

    // Line 9 & 10: Purpose text (safe wrapping)
    doc.text('This certificate is being issued on the request of the student for the purpose of', marginL, y);
    y += lineH;
    doc.setFont('helvetica', 'bold');
    doc.text(`${reason}.`, marginL, y);

    // ── Bottom Section (Certificate No, Date and Seal Only) ──
    const bottomY = pageHeight - 48;

    // Issue date
    const issueDateObj = request?.updatedAt ? new Date(request.updatedAt) : now;
    const formatNum = (n) => String(n).padStart(2, '0');
    const issueDateStr = `${formatNum(issueDateObj.getDate())}/${formatNum(issueDateObj.getMonth() + 1)}/${issueDateObj.getFullYear()}`;

    // Load signature image above the Date line
    if (signBase64) {
        doc.addImage(
            signBase64, 
            'PNG', 
            marginL,           
            bottomY - 22,      
            40,                
            18                 
        );
    }

    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(28, 28, 28);
    doc.text(`Date: ${issueDateStr}`, marginL, bottomY + 6.5);

    // Draw College Seal on bottom-right (real stamp PNG with canvas fallback)
    try {
        const stampBase64 = await safeLoadImage('/images/college_stamp.png', null);
        if (stampBase64) {
            doc.addImage(stampBase64, 'JPEG', pageWidth - 64, bottomY - 18, 42, 42);
        } else {
            const sealBase64 = await generateStampBase64(emblemBase64);
            if (sealBase64) {
                doc.addImage(sealBase64, 'JPEG', pageWidth - 64, bottomY - 18, 38, 38);
            }
        }
    } catch (e) {
        console.error('Failed to generate/draw seal:', e);
    }

    // ── Generated Audit Timestamp (Outside Border on bottom-left) ──
    const formatDigit = (n) => String(n).padStart(2, '0');
    const timestamp = `Generated On: ${formatDigit(now.getDate())}/${formatDigit(now.getMonth() + 1)}/${now.getFullYear()} ${formatDigit(now.getHours())}:${formatDigit(now.getMinutes())}:${formatDigit(now.getSeconds())}`;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(115, 115, 115); // Neutral Gray
    doc.text(timestamp, 14, pageHeight - 7.5);

    // Save/Download Action
    doc.save(`Bonafide_Certificate_${enrollmentId}.pdf`);
};
