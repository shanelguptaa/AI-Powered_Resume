# Professional Modern LaTeX Resume Template
LATEX_TEMPLATE_1 = r"""
\documentclass[10pt, letterpaper]{article}

% Packages
\usepackage{geometry}
\usepackage{enumitem}
\usepackage{hyperref}
\usepackage{xcolor}
\usepackage{titlesec}

% Page Layout
\geometry{left=0.75in, top=0.6in, right=0.75in, bottom=0.6in}
\pagenumbering{gobble}

% Styling
\titleformat{\section}{\large\bfseries\uppercase}{}{0em}{}[\titlerule]
\titlespacing{\section}{0pt}{10pt}{5pt}
\setlist[itemize]{noitemsep, topsep=0pt, leftmargin=15pt}

\begin{document}

% Header
\begin{center}
    {\huge \textbf{[[FULL_NAME]]}} \\
    [[EMAIL]] | [[PHONE]] | [[LINKEDIN]] | [[LOCATION]]
\end{center}

% Summary
\section{Summary}
[[SUMMARY]]

% Skills
\section{Technical Skills}
\begin{itemize}
    \item \textbf{Languages:} [[LANGUAGES]]
    \item \textbf{Frameworks/Tools:} [[TOOLS]]
    \item \textbf{Databases/Cloud:} [[CLOUD]]
\end{itemize}

% Experience
\section{Experience}
[[EXPERIENCE_BLOCK]]

% Education
\section{Education}
[[EDUCATION_BLOCK]]

% Projects
\section{Projects}
[[PROJECTS_BLOCK]]

\end{document}
"""

# Safe formatting functions
def format_experience(exp_list):
    if not exp_list:
        return r"\textit{No experience available}"
    block = ""
    for exp in exp_list:
        title = str(exp.get('title', 'Title'))
        company = str(exp.get('company', 'Company'))
        date = str(exp.get('date', ''))
        location = str(exp.get('location', ''))
        bullets = exp.get('bullets', ['-'])
        
        block += r"\noindent \textbf{" + title + r"} \hfill " + date + r"\\" + "\n"
        block += r"\textit{" + company + r"} \hfill " + location + r"\\" + "\n"
        block += r"\begin{itemize}" + "\n"
        for bullet in bullets:
            bullet_str = ", ".join(bullet) if isinstance(bullet, list) else str(bullet)
            block += r"    \item " + bullet_str + "\n"
        block += r"\end{itemize}" + "\n\n"
    return block

def format_education(edu_list):
    if not edu_list:
        return r"\textit{No education available}"
    block = ""
    for edu in edu_list:
        degree = str(edu.get('degree', 'Degree'))
        institution = str(edu.get('institution', 'Institution'))
        date = str(edu.get('date', ''))
        location = str(edu.get('location', ''))
        
        block += r"\noindent \textbf{" + degree + r"} \hfill " + date + r"\\" + "\n"
        block += r"\textit{" + institution + r"} \hfill " + location + r"\\" + "\n\n"
    return block

def format_projects(proj_list):
    if not proj_list:
        return r"\textit{No projects available}"
    block = ""
    for proj in proj_list:
        name = str(proj.get('name', 'Project'))
        tech = str(proj.get('tech', ''))
        date = str(proj.get('date', ''))
        bullets = proj.get('bullets', ['-'])
        
        block += r"\noindent \textbf{" + name + r"} | \textit{" + tech + r"} \hfill " + date + r"\\" + "\n"
        block += r"\begin{itemize}" + "\n"
        for bullet in bullets:
            bullet_str = ", ".join(bullet) if isinstance(bullet, list) else str(bullet)
            block += r"    \item " + bullet_str + "\n"
        block += r"\end{itemize}" + "\n\n"
    return block