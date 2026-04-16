const formTitle    = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

function afficherInscription() {
  const conn = document.getElementById("connexion-box");
  const insc = document.getElementById("inscription-box");

  conn.style.animation = 'none';
  conn.style.opacity   = '0';
  conn.style.transform = 'translateX(-20px)';
  conn.style.transition = 'opacity 0.25s, transform 0.25s';

  setTimeout(() => {
    conn.style.display = "none";
    insc.style.display = "block";
    insc.style.opacity   = '0';
    insc.style.transform = 'translateX(20px)';
    insc.style.transition = 'opacity 0.35s ease, transform 0.35s ease';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        insc.style.opacity   = '1';
        insc.style.transform = 'translateX(0)';
      });
    });

    if (formTitle)    formTitle.textContent    = "Créer un compte";
    if (formSubtitle) formSubtitle.textContent = "Rejoignez la plateforme 🎓";
  }, 250);
}

function afficherConnexion() {
  const conn = document.getElementById("connexion-box");
  const insc = document.getElementById("inscription-box");

  insc.style.opacity   = '0';
  insc.style.transform = 'translateX(20px)';
  insc.style.transition = 'opacity 0.25s, transform 0.25s';

  setTimeout(() => {
    insc.style.display = "none";
    conn.style.display = "block";
    conn.style.opacity   = '0';
    conn.style.transform = 'translateX(-20px)';
    conn.style.transition = 'opacity 0.35s ease, transform 0.35s ease';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        conn.style.opacity   = '1';
        conn.style.transform = 'translateX(0)';
      });
    });

    if (formTitle)    formTitle.textContent    = "Connexion";
    if (formSubtitle) formSubtitle.textContent = "Content de vous revoir 👋";
  }, 250);
}

async function connexion() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    showToast("Veuillez remplir tous les champs.", "error");
    return;
  }

  const btn = document.querySelector('#connexion-box .btn-submit');
  if (btn) {
    btn.textContent = "Connexion…";
    btn.disabled = true;
  }

  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      showToast(data.message, "error");
      if (btn) { btn.textContent = "Se connecter"; btn.disabled = false; }
      return;
    }

    showToast(data.message, "success");
    setTimeout(() => { window.location.href = data.redirect; }, 900);

  } catch (error) {
    console.error(error);
    showToast("Erreur de connexion au serveur.", "error");
    if (btn) { btn.textContent = "Se connecter"; btn.disabled = false; }
  }
}

async function inscription() {
  const username        = document.getElementById("newUser").value.trim();
  const email           = document.getElementById("email").value.trim();
  const password        = document.getElementById("newPass").value.trim();
  const confirmPassword = document.getElementById("confirmPass").value.trim();

  if (!username || !email || !password || !confirmPassword) {
    showToast("Veuillez remplir tous les champs.", "error");
    return;
  }

  if (password !== confirmPassword) {
    showToast("Les mots de passe ne correspondent pas.", "error");
    return;
  }

  const btn = document.querySelector('#inscription-box .btn-submit');
  if (btn) {
    btn.textContent = "Inscription…";
    btn.disabled = true;
  }

  try {
    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password, confirmPassword })
    });

    const data = await response.json();

    if (!response.ok) {
      showToast(data.message, "error");
      if (btn) { btn.textContent = "S'inscrire"; btn.disabled = false; }
      return;
    }

    showToast(data.message, "success");
    setTimeout(() => { window.location.href = data.redirect; }, 900);

  } catch (error) {
    console.error(error);
    showToast("Erreur d'inscription.", "error");
    if (btn) { btn.textContent = "S'inscrire"; btn.disabled = false; }
  }
}