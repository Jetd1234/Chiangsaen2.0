function openGoogleLogin() {
    const width = 480, height = 600;
    const left = (window.innerWidth / 2) - (width / 2);
    const top = (window.innerHeight / 2) - (height / 2);
    window.open('login.html', 'GoogleLogin', `width=${width},height=${height},top=${top},left=${left}`);
}

window.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'GOOGLE_LOGIN_SUCCESS') {
        const user = event.data.user;
        localStorage.setItem('googleUser', JSON.stringify(user));
        updateProfileUI(user);
    }
});

function updateProfileUI(user) {
    document.getElementById('loginBtn').style.display = 'none';
    document.getElementById('userProfile').style.display = 'flex';
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userAvatar').src = user.picture;
}

function logout() {
    localStorage.removeItem('googleUser');
    document.getElementById('userProfile').style.display = 'none';
    document.getElementById('loginBtn').style.display = 'block';
}

document.addEventListener('DOMContentLoaded', () => {
    const googleUser = localStorage.getItem('googleUser');
    if (googleUser) {
        try { updateProfileUI(JSON.parse(googleUser)); } catch(e) {}
    }
});