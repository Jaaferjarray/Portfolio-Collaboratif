const uploadPhoto      = document.getElementById("uploadPhoto");
const profileImage     = document.getElementById("profileImage");
const projectFile      = document.getElementById("projectFile");
const projectsDiv      = document.getElementById("projects");
const certificatesInput = document.getElementById("certificates");
const certificateList  = document.getElementById("certificateList");
const profileForm      = document.getElementById("profileForm");

uploadPhoto.addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function () {
    profileImage.src = reader.result;
    profileImage.style.animation = 'none';
    requestAnimationFrame(() => {
      profileImage.style.animation = 'fadeInPage 0.4s ease both';
    });
  };
  reader.readAsDataURL(file);
});

projectFile.addEventListener("change", function (e) {
  projectsDiv.innerHTML = "";
  Array.from(e.target.files).forEach((file, i) => {
    const div = document.createElement("div");
    div.className = "project";
    div.style.animationDelay = (i * 0.06) + 's';
    div.innerText = file.name;
    projectsDiv.appendChild(div);
  });
});

certificatesInput.addEventListener("change", function (e) {
  certificateList.innerHTML = "";
  Array.from(e.target.files).forEach((file, i) => {
    const div = document.createElement("div");
    div.className = "project";
    div.style.animationDelay = (i * 0.06) + 's';
    div.innerText = file.name;
    certificateList.appendChild(div);
  });
});

async function checkUser() {
  const res  = await fetch("/api/me");
  const data = await res.json();
  if (!data.loggedIn) window.location.href = "login.html";
}

async function loadProfile() {
  try {
    const res  = await fetch("/api/profile");
    if (!res.ok) return;

    const data = await res.json();
    if (!data.portfolio) return;

    const p = data.portfolio;

    document.getElementById("full_name").value  = p.full_name  || "";
    document.getElementById("email").value       = p.email      || "";
    document.getElementById("github").value      = p.github     || "";
    document.getElementById("linkedin").value    = p.linkedin   || "";
    document.getElementById("phone").value       = p.phone      || "";
    document.getElementById("birth_date").value  = p.birth_date ? p.birth_date.split("T")[0] : "";
    document.getElementById("level").value       = p.level      || "";
    document.getElementById("skills").value      = p.skills     || "";

    if (p.profile_image) {
      profileImage.src = p.profile_image;
    }

    projectsDiv.innerHTML = "";
    data.projects.forEach((item, i) => {
      const div = document.createElement("div");
      div.className = "project";
      div.style.animationDelay = (i * 0.06) + 's';
      div.innerHTML = `<a href="${item.file_path}" target="_blank">${item.file_name}</a>`;
      projectsDiv.appendChild(div);
    });

    certificateList.innerHTML = "";
    data.certificates.forEach((item, i) => {
      const div = document.createElement("div");
      div.className = "project";
      div.style.animationDelay = (i * 0.06) + 's';
      div.innerHTML = `<a href="${item.file_path}" target="_blank">${item.file_name}</a>`;
      certificateList.appendChild(div);
    });

  } catch (error) {
    console.error(error);
  }
}

profileForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const btn = profileForm.querySelector(".btn-save");
  if (btn) {
    btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="animation:spin 0.8s linear infinite"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg> Enregistrement…`;
    btn.disabled = true;
    btn.style.cssText += '; opacity: 0.75;';
  }

  const formData = new FormData(profileForm);

  try {
    const res  = await fetch("/api/profile", { method: "POST", body: formData });
    const data = await res.json();

    if (!res.ok) {
      showToast(data.message, "error");
    } else {
      showToast(data.message, "success");
      loadProfile();
    }
  } catch (error) {
    console.error(error);
    showToast("Erreur lors de l'enregistrement.", "error");
  } finally {
    if (btn) {
      btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> Enregistrer le profil`;
      btn.disabled = false;
      btn.style.opacity = '1';
    }
  }
});

const spinStyle = document.createElement('style');
spinStyle.textContent = '@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }';
document.head.appendChild(spinStyle);

checkUser();
loadProfile();