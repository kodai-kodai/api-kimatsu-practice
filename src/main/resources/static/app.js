
const API_BASE_URL = '/api/tracks';
const AUTH_BASE_URL = '/api/auth';

let authToken = null;
let currentUsername = null;

// エラーメッセージを表示するヘルパー関数
function displayError(message) {
    const errorElement = document.getElementById('error-message');
    if (!message) {
        errorElement.textContent = '';
        return;
    }
    errorElement.textContent = 'エラー: ' + message;
}

function updateAuthStatus() {
    const statusElement = document.getElementById('auth-status');
    const logoutButton = document.getElementById('logout-button');

    if (!statusElement || !logoutButton) {
        return;
    }

    if (authToken && currentUsername) {
        statusElement.textContent = `ログイン中: ${currentUsername}`;
        logoutButton.disabled = false;
    } else if (authToken) {
        statusElement.textContent = 'ログイン中';
        logoutButton.disabled = false;
    } else {
        statusElement.textContent = '未ログイン';
        logoutButton.disabled = true;
    }
}

function setAuthToken(token, username) {
    authToken = token;
    currentUsername = username;
    updateAuthStatus();
}

function clearAuthToken() {
    authToken = null;
    currentUsername = null;
    updateAuthStatus();
}

function ensureAuthenticated() {
    if (!authToken) {
        displayError('先にログインしてください。');
        return false;
    }
    return true;
}

async function handleAuthRequest(endpoint, credentials) {
    displayError('');
    try {
        const response = await fetch(`${AUTH_BASE_URL}/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials),
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`${response.status} ${response.statusText}${errorBody ? `: ${errorBody}` : ''}`);
        }

        const data = await response.json();
        if (!data.token) {
            throw new Error('レスポンスにトークンが含まれていません。');
        }

        setAuthToken(data.token, credentials.username);
        await fetchNotes();
    } catch (error) {
        displayError(`${endpoint} 失敗: ${error.message}`);
        throw error;
    }
}

// ----------------------------------------------------
// 認証フォームのイベントハンドラ
// ----------------------------------------------------

document.getElementById('login-form').addEventListener('submit', async (event) => {
    event.preventDefault();

    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
        displayError('ユーザー名とパスワードを入力してください。');
        return;
    }

    try {
        await handleAuthRequest('login', { username, password });
        event.target.reset();
    } catch (e) {
        // handleAuthRequest内でエラーメッセージを表示しているため、ここでは追加処理のみ
        console.error(e);
    }
});

document.getElementById('register-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value;

    if (!username || !password) {
        displayError('ユーザー名とパスワードを入力してください。');
        return;
    }

    try {
        await handleAuthRequest('register', { username, password });
        event.target.reset();
    } catch (e) {
        console.error(e);
    }
});

document.getElementById('logout-button').addEventListener('click', () => {
    clearAuthToken();
    displayError('');
    document.getElementById('notes-list').innerHTML = '';
    alert('ログアウトしました。');
});
// ----------------------------------------------------
// GET: 全てのメモを取得して表示する
// ----------------------------------------------------
async function fetchNotes() {
    document.getElementById('error-message').textContent = '';
    const listDiv = document.getElementById('notes-list');

    if (!ensureAuthenticated()) {
        listDiv.innerHTML = '';
        return;
    }

    listDiv.innerHTML = 'ロード中...';

    try {
        const response = await fetch(API_BASE_URL, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
            },
        });

        if (!response.ok) {
            throw new Error(`HTTPエラー! ステータス: ${response.status}`);
        }

        const notes = await response.json();

        listDiv.innerHTML = '';

        if (notes.length === 0) {
            listDiv.innerHTML = '<p>メモはありません。</p>';
            return;
        }

        notes.forEach(track => {
            const item = document.createElement('div');
            item.className = 'note-item';
            const title = document.createElement('strong');
            title.textContent = track.title;
            const artist = document.createElement('div');
            artist.textContent = track.artist;
            item.append(title, artist);
            listDiv.appendChild(item);
        });

    } catch (error) {
        displayError(`メモ一覧の取得に失敗しました: ${error.message}`);
        listDiv.innerHTML = '';
    }
}
