async function loadPortfolios() {
  const container = document.getElementById("portfolioList");

  container.innerHTML = `
    <div class="portfolio-card" style="opacity:0.4;pointer-events:none;">
      <div class="card-header"></div>
      <div class="card-body"><div style="height:14px;background:var(--bg-input);border-radius:4px;width:60%;margin-bottom:12px;"></div></div>
    </div>
  `.repeat(3);

  try {
    const res  = await fetch("/api/portfolios");
    const data = await res.json();

    if (!res.ok) {
      container.innerHTML = `<p>${data.message}</p>`;
      return;
    }

    if (data.length === 0) {
      container.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:80px 20px;">
          <div style="font-size:48px;margin-bottom:16px;">🎓</div>
          <p style="color:var(--muted);font-size:16px;">Aucun portfolio disponible pour l'instant.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = "";

    data.forEach((portfolio, index) => {
      const card = document.createElement("div");
      card.className = "portfolio-card";
      card.style.animationDelay = (index * 0.07) + 's';

      const skillsHTML = portfolio.skills
        ? `<div class="skills-tags">
            ${portfolio.skills.split(/[,;\n]+/).slice(0, 5).map(s => s.trim()).filter(Boolean).map(s => `<span class="skill-tag">${s}</span>`).join('')}
           </div>`
        : `<span class="card-field-value empty">Non renseigné</span>`;

      const levelHTML = portfolio.level
        ? `<span class="level-badge">${portfolio.level}</span>`
        : `<span class="card-field-value empty">Non renseigné</span>`;

      let certificatesHTML = `<p class="file-empty">Aucun certificat</p>`;
      if (portfolio.certificates && portfolio.certificates.length > 0) {
        certificatesHTML = portfolio.certificates.map(c => `
          <div class="file-item">
            <a href="${c.file_path}" target="_blank">${c.file_name}</a>
          </div>
        `).join('');
      }

      let projectsHTML = `<p class="file-empty">Aucun projet</p>`;
      if (portfolio.projects && portfolio.projects.length > 0) {
        projectsHTML = portfolio.projects.map(p => `
          <div class="file-item">
            <a href="${p.file_path}" target="_blank">${p.file_name}</a>
          </div>
        `).join('');
      }

      const githubVal = portfolio.github
        ? `<a href="${portfolio.github.startsWith('http') ? portfolio.github : 'https://' + portfolio.github}" target="_blank" style="color:var(--blue);text-decoration:none;">${portfolio.github}</a>`
        : `<span class="card-field-value empty">Non renseigné</span>`;

      const linkedinVal = portfolio.linkedin
        ? `<a href="${portfolio.linkedin.startsWith('http') ? portfolio.linkedin : 'https://' + portfolio.linkedin}" target="_blank" style="color:var(--blue);text-decoration:none;">${portfolio.linkedin}</a>`
        : `<span class="card-field-value empty">Non renseigné</span>`;

      card.innerHTML = `
        <div class="card-header">
          <img src="${portfolio.profile_image || 'images/default.png'}" alt="Photo de ${portfolio.full_name || portfolio.username}" onerror="this.src='images/default.png'">
        </div>

        <div class="card-body">
          <h2>${portfolio.full_name || portfolio.username}</h2>

          <div class="card-field">
            <span class="card-field-label">Niveau</span>
            <div>${levelHTML}</div>
          </div>

          <div class="card-field">
            <span class="card-field-label">Email</span>
            <span class="card-field-value">${portfolio.email || '<span class="empty">Non renseigné</span>'}</span>
          </div>

          <div class="card-field">
            <span class="card-field-label">Téléphone</span>
            <span class="card-field-value">${portfolio.phone || '<span class="empty">Non renseigné</span>'}</span>
          </div>

          <div class="card-field">
            <span class="card-field-label">GitHub</span>
            <span class="card-field-value">${githubVal}</span>
          </div>

          <div class="card-field">
            <span class="card-field-label">LinkedIn</span>
            <span class="card-field-value">${linkedinVal}</span>
          </div>

          <div class="card-field" style="align-items:flex-start;margin-top:4px;">
            <span class="card-field-label">Skills</span>
            ${skillsHTML}
          </div>

          <div class="portfolio-files">
            <h3>Certificats</h3>
            ${certificatesHTML}

            <h3>Projets</h3>
            ${projectsHTML}
          </div>
        </div>
      `;

      container.appendChild(card);
    });

  } catch (error) {
    console.error(error);
    container.innerHTML = `<p>Erreur lors du chargement des portfolios.</p>`;
  }
}

loadPortfolios();