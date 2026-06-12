import os
import sys
import xml.etree.ElementTree as ET
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.pdfgen import canvas

# Custom Canvas to handle page numbers and headers/footers
class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_number(num_pages)
            super().showPage()
        super().save()

    def draw_page_number(self, page_count):
        self.saveState()
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(colors.HexColor("#64748B"))
        
        # Running Header
        self.drawString(36, 756, "TEST CASE REPORT")
        self.drawRightString(576, 756, "CONFIDENTIAL")
        self.setStrokeColor(colors.HexColor("#E2E8F0"))
        self.setLineWidth(0.5)
        self.line(36, 750, 576, 750)
        
        # Running Footer
        self.line(36, 45, 576, 45)
        self.setFont("Helvetica", 8)
        self.drawString(36, 32, "IPM Lampung - Database Management System")
        self.drawRightString(576, 32, f"Page {self._pageNumber} of {page_count}")
        self.restoreState()

def create_pdf(xml_string, output_pdf):
    # Parse XML
    root = ET.fromstring(xml_string)
    
    tc_id = root.attrib.get('id', 'N/A')
    tc_status = root.attrib.get('status', 'N/A')
    title = root.find('title').text
    description = root.find('description').text
    
    metadata_node = root.find('metadata')
    created_by = metadata_node.find('created_by').text
    date_str = metadata_node.find('date').text
    priority = metadata_node.find('priority').text
    environment = metadata_node.find('environment').text
    
    # Initialize Document
    doc = SimpleDocTemplate(
        output_pdf,
        pagesize=letter,
        leftMargin=36,
        rightMargin=36,
        topMargin=60,
        bottomMargin=60
    )
    
    # Styles
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor("#1E293B")
    )
    
    subtitle_style = ParagraphStyle(
        'DocSub',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#475569")
    )
    
    meta_label_style = ParagraphStyle(
        'MetaLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#475569")
    )
    
    meta_value_style = ParagraphStyle(
        'MetaVal',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#0F172A")
    )
    
    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.white
    )
    
    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#0F172A")
    )
    
    table_cell_bold = ParagraphStyle(
        'TableCellBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#0F172A")
    )
    
    pass_style = ParagraphStyle(
        'PassStatus',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=11,
        textColor=colors.HexColor("#15803D")
    )
    
    fail_style = ParagraphStyle(
        'FailStatus',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=11,
        textColor=colors.HexColor("#B91C1C")
    )

    story = []

    # --- Header Section ---
    status_color = "#15803D" if tc_status == "Passed" else "#B91C1C"
    status_bg = "#DCFCE7" if tc_status == "Passed" else "#FEE2E2"
    status_border = "#BBF7D0" if tc_status == "Passed" else "#FECACA"
    
    status_text = Paragraph(f"<font color='{status_color}'><b>{tc_status.upper()}</b></font>", ParagraphStyle('StatusText', parent=styles['Normal'], alignment=1, fontSize=10, leading=12))
    
    status_badge = Table([[status_text]], colWidths=[90])
    status_badge.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor(status_bg)),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor(status_border)),
    ]))
    
    header_table = Table([[Paragraph(title, title_style), status_badge]], colWidths=[440, 100])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 4))
    story.append(Paragraph(description, subtitle_style))
    story.append(Spacer(1, 12))

    # --- Metadata Section ---
    meta_data = [
        [
            Paragraph("Test Case ID:", meta_label_style), Paragraph(tc_id, meta_value_style),
            Paragraph("Priority:", meta_label_style), Paragraph(priority, meta_value_style)
        ],
        [
            Paragraph("Author:", meta_label_style), Paragraph(created_by, meta_value_style),
            Paragraph("Date:", meta_label_style), Paragraph(date_str, meta_value_style)
        ],
        [
            Paragraph("Environment:", meta_label_style), Paragraph(environment, meta_value_style),
            Paragraph("Execution:", meta_label_style), Paragraph("Automated", meta_value_style)
        ]
    ]
    meta_table = Table(meta_data, colWidths=[90, 180, 90, 180])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F8FAFC")),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ('LINEBELOW', (0,0), (-1,-1), 0.5, colors.HexColor("#E2E8F0")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#CBD5E1")),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 15))

    # --- Test Steps Section ---
    steps_data = [[
        Paragraph("Step", table_header_style),
        Paragraph("Test Step / Action Description", table_header_style),
        Paragraph("Expected Result", table_header_style),
        Paragraph("Status", table_header_style)
    ]]
    
    for step_node in root.findall('./steps/step'):
        s_id = step_node.attrib.get('id', '')
        action = step_node.find('action').text
        expected = step_node.find('expected').text
        s_status = step_node.find('status').text
        
        status_style = pass_style if s_status.lower() == 'pass' else fail_style
        
        steps_data.append([
          Paragraph(f"#{s_id}", table_cell_bold),
          Paragraph(action, table_cell_style),
          Paragraph(expected, table_cell_style),
          Paragraph(s_status.upper(), status_style)
        ])
        
    # Total page width is 540 (612 - 72)
    steps_table = Table(steps_data, colWidths=[40, 250, 190, 60])
    
    t_style = [
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#1E293B")),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
    ]
    
    # Alternating row colors
    for i in range(1, len(steps_data)):
        if i % 2 == 0:
            t_style.append(('BACKGROUND', (0,i), (-1,i), colors.HexColor("#F8FAFC")))
            
    steps_table.setStyle(TableStyle(t_style))
    story.append(steps_table)
    story.append(Spacer(1, 15))

    # --- Sign-off Block ---
    sign_data = [
        [
            Paragraph("<b>Prepared By:</b>", meta_label_style),
            Paragraph("<b>Reviewed By:</b>", meta_label_style),
            Paragraph("<b>Approved By:</b>", meta_label_style)
        ],
        [
            Paragraph("<br/><br/>_______________________<br/>QA Engineer", meta_value_style),
            Paragraph("<br/><br/>_______________________<br/>QA Lead", meta_value_style),
            Paragraph("<br/><br/>_______________________<br/>Product Manager", meta_value_style)
        ]
  ]
    sign_table = Table(sign_data, colWidths=[180, 180, 180])
    sign_table.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(sign_table)

    # Build PDF
    doc.build(story, canvasmaker=NumberedCanvas)

if __name__ == "__main__":
    xml_data = """<?xml version="1.0" encoding="UTF-8"?>
    <testcase id="TC-101" status="Passed">
        <title>Sistem Basis Data Kaderisasi IPM</title>
        <description>Verifikasi alur integrasi data dari tingkat Pimpinan Ranting, Cabang, hingga Daerah di bawah pengawasan Pimpinan Wilayah IPM Provinsi Lampung.</description>
        <metadata>
            <created_by>Tim IT PW IPM</created_by>
            <date>2026-06-12</date>
            <priority>Tinggi</priority>
            <environment>Production Server (Lampung)</environment>
        </metadata>
        <steps>
            <step id="1">
                <action>Ganti operator aktif menjadi Pimpinan Ranting SMA Muhammadiyah 2 Bandar Lampung lalu isi formulir data kader baru.</action>
                <expected>Sistem memvalidasi input, mengunci relasi wilayah ke Cabang Kedaton &amp; Daerah Bandar Lampung, lalu menyimpan data secara lokal.</expected>
                <status>Pass</status>
            </step>
            <step id="2">
                <action>Ganti operator ke Pimpinan Cabang Kedaton dan buka menu 'Database' untuk melihat pembaharuan data.</action>
                <expected>Data kader baru dari Ranting tampil di tabel Cabang secara otomatis (data terhubung).</expected>
                <status>Pass</status>
            </step>
            <step id="3">
                <action>Ganti operator ke Pimpinan Daerah Bandar Lampung lalu edit data detail kader yang baru dimasukkan.</action>
                <expected>Proses edit berhasil dan tersimpan secara global. Perubahan terelasi dengan benar.</expected>
                <status>Pass</status>
            </step>
            <step id="4">
                <action>Ganti operator ke Pimpinan Wilayah Lampung dan buka halaman Dashboard.</action>
                <expected>Peta interaktif menunjukkan peningkatan jumlah kader di Kota Bandar Lampung secara akurat.</expected>
                <status>Pass</status>
            </step>
            <step id="5">
                <action>Unduh data kader dalam format berkas CSV menggunakan tombol 'Ekspor CSV'.</action>
                <expected>Berkas terunduh dengan benar, berisi semua rincian data kader se-provinsi.</expected>
                <status>Pass</status>
            </step>
        </steps>
    </testcase>
    """
    create_pdf(xml_data, "test_case_report.pdf")
    print("PDF successfully generated.")
