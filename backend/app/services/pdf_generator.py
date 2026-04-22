import io
from fpdf import FPDF
from datetime import datetime

class ProjectPDF(FPDF):
    def header(self):
        self.set_font('helvetica', 'B', 20)
        self.set_text_color(0, 150, 255) # Blue
        self.cell(0, 10, 'AGILESYNC - RAPPORT DE PROJET', ln=True, align='C')
        self.ln(10)

    def footer(self):
        self.set_y(-15)
        self.set_font('helvetica', 'I', 8)
        self.cell(0, 10, f'Page {self.page_no()} | GǸnǸrǸ le {datetime.now().strftime("%d/%m/%Y")}', align='C')

def generate_project_report(project_data: dict, tasks: list, stats: dict):
    pdf = ProjectPDF()
    pdf.add_page()
    
    # Project Info
    pdf.set_font('helvetica', 'B', 16)
    pdf.set_text_color(0, 0, 0)
    pdf.cell(0, 10, f"Projet : {project_data.get('name', 'N/A')}", ln=True)
    pdf.set_font('helvetica', '', 11)
    pdf.multi_cell(0, 7, f"Description : {project_data.get('description', 'N/A')}")
    pdf.ln(5)

    # Statistics Summary
    pdf.set_font('helvetica', 'B', 14)
    pdf.cell(0, 10, "RǸsumǸ des Performances", ln=True)
    pdf.set_font('helvetica', '', 11)
    
    col_width = 45
    pdf.cell(col_width, 10, "Total Tǽches", 1)
    pdf.cell(col_width, 10, "TerminǸes", 1)
    pdf.cell(col_width, 10, "En Cours", 1)
    pdf.cell(col_width, 10, "BloquǸes", 1, ln=True)
    
    pdf.cell(col_width, 10, str(len(tasks)), 1)
    pdf.cell(col_width, 10, str(stats.get("DONE", 0)), 1)
    pdf.cell(col_width, 10, str(stats.get("IN_PROGRESS", 0)), 1)
    pdf.cell(col_width, 10, str(stats.get("BLOCKED", 0)), 1, ln=True)
    pdf.ln(10)

    # Blocked Tasks Detail
    blocked_tasks = [t for t in tasks if t.get("status") == "BLOCKED"]
    if blocked_tasks:
        pdf.set_font('helvetica', 'B', 14)
        pdf.set_text_color(255, 0, 0) # Red
        pdf.cell(0, 10, "ALERTES : Tǽches BloquǸes (SOS)", ln=True)
        pdf.set_font('helvetica', '', 10)
        pdf.set_text_color(0, 0, 0)
        
        for t in blocked_tasks:
            pdf.cell(0, 7, f"- {t['title']}", ln=True)
            pdf.set_font('helvetica', 'I', 9)
            pdf.multi_cell(0, 6, f"  Raison : {t.get('blocked_reason', 'Non spǸcifiǸe')}")
            pdf.set_font('helvetica', '', 10)
            pdf.ln(2)
            
    # Task List
    pdf.ln(5)
    pdf.set_font('helvetica', 'B', 14)
    pdf.cell(0, 10, "DǸtails des OpǸrations", ln=True)
    pdf.set_font('helvetica', 'B', 10)
    pdf.cell(100, 7, "Titre", 1)
    pdf.cell(40, 7, "Statut", 1)
    pdf.cell(40, 7, "PrioritǸ", 1, ln=True)
    
    pdf.set_font('helvetica', '', 9)
    for t in tasks[:20]: # Show top 20 for brevity in report
        pdf.cell(100, 7, t['title'][:55], 1)
        pdf.cell(40, 7, t['status'], 1)
        pdf.cell(40, 7, t['priority'], 1, ln=True)

    return bytes(pdf.output())
