

document.addEventListener("DOMContentLoaded", () => {
   const loginScreen = document.createElement("div");

   loginScreen.id = "loginScreen";

   loginScreen.innerHTML = `
   <div style="
   position:fixed;
   inset:0;
   background:#14243a;
   display:flex;
   justify-content:center;
   align-items:center;
   z-index:9999;
   ">

   <div style="
   background:white;
   padding:40px;
   border-radius:12px;
   width:350px;
   text-align:center;
   ">

   <h2>ADLİ BİLİŞİM</h2>
   <p>Sistem Girişi</p>

   <input id="email"
   type="email"
   placeholder="E-posta"
   style="width:100%;padding:12px;margin:10px 0;">

   <input id="password"
   type="password"
   placeholder="Şifre"
   sytle="width:100%;padding:12px;margin:10px 0;">

   <button id="loginButton"
   sytle="width:100%;padding:12px;background:#2563eb;color:white;border:0;border-radius:6px;">
   Giriş Yap
   </button>

   <p id="loginMessage"></p>
   </div>
   </div>
   `;

   document.body.appendChild(loginScreen);

   document.getElementById("loginButton").addEventListener("click", async() => {

    const Email = document.getElementById("email").value;
    
    const Password = document.getElementById("password").value ;
    const message = document.getElementById("loginMessage");

    try{
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ Email, Password })
        });

        const data = await response.json();

        if(!response.ok){
            throw new Error(data.message || "Giriş başarısız.");
        }

        localStorage.setItem("token", data.token);
        loginScreen.remove();
        
        message.textContent = "Giriş başarılı!";
        console.log("Kullanıcı giriş yaptı: ", data.user);
    } catch(error){
        message.textContent = error.message;
    }
});
});

async function loadDashboardData() {
    const token = localStorage.getItem("token");

    if(!token){
        console.log("Giriş tokeni bulunamadı.");
        return;
    }

    try{
        const evidenceResponse = await fetch("/api/evidence", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if(!evidenceResponse.ok){
            throw new Error("Deliller getirilemedi.");
        }

        const evidence = await evidenceResponse.json();

        document.getElementById("evidenceCount").textContent = 
        evidence.length;

        const logResponse = await fetch("/api/evidence/audit-logs", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (logResponse.ok){
            const logData = await logResponse.json();

            document.getElementById("logCount").textContent =
            logData.logs.length;
        }

        document.getElementById("systemStatus").textContent = 
        "Sistem aktif. Veriler başarıyla yüklendi.";
    } catch(error){
        console.error("Dashboard hatası: ", error);
        document.getElementById("systemStatus").textContent = 
        "Veriler yüklenirken hata oluştu.";
    }
}

loadDashboardData();

const evidenceMenu = document.getElementById("evidenceMenu");
const evidenceSection = document.getElementById("evidenceSection");

const fileMenu = document.getElementById("fileMenu");
const fileSection = document.getElementById("fileSection");

const reportMenu = document.getElementById("reportMenu");
const reportSection = document.getElementById("reportSection");

const logMenu = document.getElementById("logMenu");
const logSection = document.getElementById("logSection");

const userMenu = document.getElementById("userMenu");
const usersSection = document.getElementById("usersSection");

const dashboardHeader = document.querySelector(".main > header");
const dashboardCards = document.querySelector(".main > .cards");
const dashboardContent = document.querySelector(".main > section.content");

const loadEvidenceButton = document.getElementById("loadEvidence");
const evidenceTable = document.getElementById("evidenceTable");

const dashboardMenu = document.getElementById("dashboardMenu");

function showSection(section) {
    document.querySelectorAll(".sidebar li").forEach(item => {
        item.classList.remove("active");
    });

    const activeMenu = {
        dashboard: "dashboardMenu",
        evidence: "evidenceMenu",
        files: "fileMenu",
        reports: "reportMenu",
        logs: "logMenu",
        users: "userMenu"
    };
    if(activeMenu[section]){
        document.getElementById(activeMenu[section]).classList.add("active");
    }

    dashboardHeader.style.display = "none";
    dashboardCards.style.display = "none";
    dashboardContent.style.display = "none";

    evidenceSection.style.display = "none";
    reportSection.style.display = "none";
    fileSection.style.display = "none";
    logSection.style.display = "none";
    usersSection.style.display = "none";

    if (section === "dashboard"){
        dashboardHeader.style.display = "block";
        dashboardCards.style.display = "grid";
        dashboardContent.style.display = "block";
    }

    if(section === "evidence"){
        evidenceSection.style.display = "block";
        loadEvidence();
    }
    if(section === "files"){
        fileSection.style.display = "block";
    }
    if(section === "reports"){
        reportSection.style.display = "block";
    }
    if(section === "logs"){
        logSection.style.display = "block";
    }
    if(section === "users"){
        usersSection.style.display = "block";
    }
}

dashboardMenu.addEventListener("click", () => showSection("dashboard"));
evidenceMenu.addEventListener("click", () => showSection("evidence"));
fileMenu.addEventListener("click", () => showSection("files"));
reportMenu.addEventListener("click", () => showSection("reports"));
logMenu.addEventListener("click", () => showSection("logs"));
userMenu.addEventListener("click", () => showSection("users"));

document.getElementById("loadLogsButton")
.addEventListener("click", loadLogs);

async function loadLogs() {
    const token = localStorage.getItem("token");
    const logTable = document.getElementById("logTable");

    try{
        const response = await fetch("/api/evidence/audit-logs",{
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if(!response.ok){
            throw new Error("İşlem kayıtları getirilemedi.");
        }

        const data = await response.json();

        logTable.innerHTML = "";

        data.logs.forEach(log => {
            const row = document.createElement("tr");

            [
                log.AuditID,
                log.EvidenceID,
                log.ActionType,
                log.Details,
                new Date(log.CreatedAt).toLocaleString("tr-TR")
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });
            logTable.appendChild(row);
        });
    } catch (error){
        console.error("İşlem kayıtları hatası:", error);
        alert(error.message);
    }
}

async function loadEvidence() {
    const token = localStorage.getItem("token");
    
    try {
        const response = await fetch("/api/evidence", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if(!response.ok){
            throw new Error("Deliller getirilemedi.");
        }

        const evidenceList = await response.json();

        evidenceTable.innerHTML = "";

        evidenceList.forEach(evidence => {

            const row = document.createElement("tr");

            [
                evidence.EvidenceID,
                evidence.EvidenceNumber,
                evidence.EvidenceName,
                evidence.EvidenceType,
                evidence.Status
            ].forEach(value => {

                const cell = document.createElement("td");
                cell.textContent = value ?? "-";
                row.appendChild(cell);
            });
            evidenceTable.appendChild(row);
        });
    } catch (error){
        console.error("Delil listeleme hatası:", error);
        alert(error.message);
    }
}
loadEvidenceButton.addEventListener("click", loadEvidence);

const uploadFileButton = document.getElementById("uploadFileButton");

uploadFileButton.addEventListener("click", async () => {
    const token = localStorage.getItem("token");

    const evidenceID = document.getElementById("fileEvidenceId").value;
    const file = document.getElementById("fileInput").files[0];

    if(!evidenceID || !file){
        alert("Lütfen Delil ID ve dosya seçin.");
        return;
    }

    const formData = new FormData();

    formData.append("EvidenceID", evidenceID);
    formData.append("file", file);

    try{
        const response = await fetch("/api/evidence/upload", {
            method: "POST",
            headers:{
                Authorization: `Bearer ${token}`
            },
            body: formData
        });

        const result = await response.json();

        if(!response.ok){
            throw new Error(result.message || "Dosya yüklenemedi.");
        }

        alert("Dosya başarıyla yüklendi!");

        document.getElementById("fileInput").value = "";
        document.getElementById("fileEvidenceId").value = "";
    } catch(error){
        alert(error.message);
    }
});

fileMenu.addEventListener("click", () => {

    dashboardHeader.style.display = "none";
    dashboardCards.style.display = "none";
    dashboardContent.style.display = "none";

    evidenceSection.style.display = "none";

    fileSection.style.display = "block";
    loadFiles();
});

async function loadFiles(){
    const token = localStorage.getItem("token");
    const fileTable = document.getElementById("fileTable");
    
    fileTable.innerHTML = "";

    try {
        const response = await fetch("/api/evidence/files", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();

        if(!response.ok){
            throw new Error(result.message || "Dosyalar getirilmedi.");
        }

        const files = result.files;

        console.log("Dosya bilgileri:", files);

        if(!files || files.length === 0){
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 7;
            cell.textContent = "Henüz kayıtlı dosya bulunmuyor.";

            row.appendChild(cell);
            fileTable.appendChild(row);
            return;
        }

        files.forEach(file => {
            const row = document.createElement("tr");

            const values = [
                file.FileID,
                file.EvidenceID,
                file.FileName,
                file.FileSize + " bytes ",
                file.HashAlgorithm,
                file.HashValue,
                file.UploadDate
                ? new Date(file.UploadDate).toLocaleString("tr-TR")
                : "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "-";
                row.appendChild(cell);
            });

            const verifyCell = document.createElement("td");
            const verifyButton = document.createElement("button");

            verifyButton.textContent = "Doğrula";
            verifyButton.className = "verify-button";

            verifyButton.addEventListener("click", async () => {
                try{
                    verifyButton.disabled = true;
                    verifyButton.textContent = "Kontrol ediliyor...";

                    const verifyResponse = await fetch(
                        `/api/evidence/verify/${file.FileID}`,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    const verifyResult = await verifyResponse.json();

                    if(!verifyResponse.ok) {
                        throw new Error(verifyResult.message);
                    }
                    if(verifyResult.isIntact){
                        alert("✅ Dosya bütünlüğü doğrulandı!");
                    } else{
                        alert("⚠️ UYARI! Dosyanın bütünlüğü değişmiş!");
                    }
                } catch(error){
                    alert("Doğrulama hatası: " + error.message);
                } finally{
                    verifyButton.disabled = false;
                    verifyButton.textContent = "Doğrula";
                }
            });

            verifyCell.appendChild(verifyButton);
            row.appendChild(verifyCell);

            fileTable.appendChild(row);
        });
    } catch(error) {
        console.error("Dosya listeleme hatası:", error);
        alert(error.message);
    }
} 

function escapeHTML(value){
    return String(value ?? "-")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll(`"`, "&quot;")
    .replaceAll("`", "&#39;");
}

async function generateReport(type){

    const reportWindow = window.open("", "_blank");

    if(!reportWindow){
        alert("Pop-up engellendi. Tarayıcı ayarlarını kontrol et.");
        return;
    }

    const token = localStorage.getItem("token");
    try{
        let endpoint;

        if(type === "evidence") {
            endpoint = "/api/evidence";
        } else{
            endpoint = "/api/evidence/files";
        }

        const response = await fetch(endpoint, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if(!response.ok){
            throw new Error("Rapor verileri alınamadı.");
        }

        const data = await response.json();

        console.log("Rapor API cevabı: ", data);

        const records = Array.isArray(data)
        ? data
        : data?.files ?? data?.recordset ?? data?.data;

        if(!Array.isArray(records)) {
            console.error("Beklenen dosya listesi alınamadı: ", data);
            throw new Error("Rapor verileri beklenen formatta değil.");
        }

        const title = type === "evidence"
        ? "Delil Raporu"
        : "Dosya Raporu";

        let headers;
        let rows;

        if(type === "evidence"){
            headers = [
                "Delil ID",
                "Delil Numarası",
                "Delil Adı",
                "Delil Türü",
                "Durum"
            ];

            rows = records.map(item => [
                item.EvidenceID,
                item.EvidenceNumber,
                item.EvidenceName,
                item.EvidenceType,
                item.Status
            ]);
        } else{
            headers = [
                "Dosya ID",
                "Delil ID",
                "Dosya Adı",
                "Dosya Boyutu",
                "Hash Algoritması",
                "Hash Değeri"
            ];

            rows = records.map(item => [
                item.FileID,
                item.EvidenceID,
                item.FileName,
                item.FileSize,
                item.HashAlgorithm,
                item.HashValue
            ]);
        }

        const tableHeaders = headers.map(header =>
            `<th>${escapeHTML(header)}</th>`
        ).join("");

        const tableRows = rows.map(row =>
            `<tr>${row.map(value =>
                `<td>${escapeHTML(value)}</td>`
            ).join("")}</tr>`
        ).join("");

        reportWindow.document.write(`
            <!DOCTYPE html>
            <html lang="tr">
            <head>
            <meta charset="UTF-8">
            <title>${title}</title>

            <style>
            body {
            font-family: Arial, sans-serif;
            padding: 30px;
            }

            h1 {
            color: #174b80;
            }

            table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 25px;
            }

            th, td{
            border: 1px solid #ccc;
            padding: 10px;
            text-align: left;
            overflow-wrap: anywhere;
            }

            th{
            background-color: #e8eef5;
            }

            button {
            padding: 12px 20px;
            background: #1673d1;
            color: white;
            border: none;
            cursor: pointer;
            margin-top: 20px;
            }

            @media print{
            button {
            display:none;
            }
            }
            </style>

            </head>

            <body>

            <h1>Adli Bilişim Yönetim Sistemi</h1>

            <h2>${title}</h2>

            <p>
            Toplam Kayıt: ${records.length}
            </p>

            <p>
            Rapor Tarihi:
            ${new Date().toLocaleString("tr-TR")}
            </p>

            <table>

            <thead>

            <tr>
            ${tableHeaders}
            </tr>

            </thead>

            <tbody>
            ${tableRows || `
                <tr>
                <td colspan="${headers.length}">
                Kayıt bulunamadı.
                </td>
                </tr>
                `}
                </tbody>

                </table>

                <button onclick="window.print()">
                Raporu Yazdır / PDF Kaydet
                </button>

                </body>

                </html>
            `);

            reportWindow.document.close();
    } catch (error){
        reportWindow.close();

        console.error("Rapor oluşturma hatası:", error);

        alert("Rapor oluşturulamadı: " + error.message);
    }
}

document.getElementById("evidenceReportButton")
.addEventListener("click", () => {
    generateReport("evidence");
});

document.getElementById("fileReportButton")
.addEventListener("click", () => {
    generateReport("files");
});

const userForm = document.getElementById("userForm");

userForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const token = localStorage.getItem("token");

    const userData = {
        FullName: document.getElementById("userFullName").value.trim(),
        Email: document.getElementById("userEmail").value.trim(),
        Password: document.getElementById("userPassword").value,
        Role: document.getElementById("userRole").value
    };

    try{
        const response = await fetch("/api/users", {
            method: "POST",
            headers: {
                "Content-Type":"application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(userData)
        });

        const result = await response.json();

        if(!response.ok){
            throw new Error(result.message || "Kullanıcı eklenemedi.");
        }

        alert("Kullanıcı başarıyla eklendi!");

        userForm.reset();
    } catch(error){
        alert(error.message);
        console.error(error);
    }
});

async function loadUsers(){
    const token = localStorage.getItem("token");
    const userTable = document.getElementById("userTable");

    userTable.innerHTML = "";

    try{
        const response = await fetch("/api/users", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const users = await response.json();

        if(!response.ok){
            throw new Error("Kullanıcılar getirilemedi.");
        }

        if(users.length === 0){
            userTable.innerHTML =
            "<tr><td colspan='6'>Henüz kullanıcı bulunmuyor.</td></tr>";
            return;
        }

        users.forEach(user => {
            const row = document.createElement("tr");

            const values = [
                user.UserID,
                user.FullName,
                user.Email,
                user.Role,
                user.CreatedAt
                ? new Date(user.CreatedAt).toLocaleString("tr-TR")
                : "-"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "-";
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Sil";

            deleteButton.addEventListener("click", async () => {
                if(!confirm("Bu kullanıcıyı silmek istediğine emin misin?")){
                    return;
                }

                try{
                    const response = await fetch(`/api/users/${user.UserID}`, {
                        method: "DELETE",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    });

                    const result = await response.json();

                    if(!response.ok){
                        throw new Error(result.message || "Kullanıcı silinemedi.");
                    }

                    alert("Kullanıcı başarıyla silindi!");
                    loadUsers();
                } catch (error){
                    alert(error.message);
                    console.error(error);
                }
            });

            const editButton = document.createElement("button");
            editButton.textContent = "Güncelle";

            editButton.addEventListener("click", async () => {
                const fullName = prompt("Yeni ad soyad:", user.FullName);
                if(fullName === null) return;

                const email = prompt("Yeni e-posta:", user.Email);
                if(email === null) return;

                const role = prompt("Yeni rol (User / Uzman / Admin):", user.Role);
                if(role === null) return;

                const password = prompt("Yeni şifre (değiştirmeyeceksen boş bırak):");

                const updateUser = {
                    FullName: fullName.trim(),
                    Email: email.trim(),
                    Role: role.trim()
                };

                if(password && password.trim()){
                    updateUser.Password = password;
                }
                try {
                    const response = await fetch(`/api/users/${user.UserID}`, {
                        method: "PUT",
                        headers:{
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify(updateUser)
                    });

                    const result = await response.json();

                    if(!response.ok){
                        throw new Error(result.message || "Kullanıcı güncellenemedi.");
                    }

                    alert("Kullanıcı başarıyla güncellendi!");
                    loadUsers();
                } catch(error){
                    alert(error.message);
                    console.error(error);
                }
            });

            actionCell.appendChild(deleteButton);
            actionCell.appendChild(editButton);

            row.appendChild(actionCell);

            userTable.appendChild(row);
        });
    } catch (error){
        console.error("Kullanıcı listeleme hatası:", error);
        alert(error.message);
    }
}

document.getElementById("loadUsersButton")
.addEventListener("click", loadUsers);