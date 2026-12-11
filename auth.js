const KEY_USERS = "tvb_users";
const KEY_CURRENT_USER = "tvb_current_user";

function initUsers() {
  if (!localStorage.getItem(KEY_USERS)) {
    const users = [
      { username: "admin", password: "123", role: "admin" },
      { username: "user1", password: "123", role: "user" },
    ];
    localStorage.setItem(KEY_USERS, JSON.stringify(users));
  }
}

function getUsers() {
  initUsers();
  return JSON.parse(localStorage.getItem(KEY_USERS) || "[]");
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(KEY_CURRENT_USER) || "null");
}

function registerUser(username, password) {
  username = username.trim();
  password = password.trim();

  if (username.length < 3 || password.length < 3) {
    alert("Tên đăng nhập và mật khẩu tối thiểu 3 ký tự.");
    return false;
  }

  const users = getUsers();
  for (let i = 0; i < users.length; i++) {
    if (users[i].username === username) {
      alert("Tên đăng nhập đã tồn tại.");
      return false;
    }
  }

  users.push({ username: username, password: password, role: "user" });
  localStorage.setItem(KEY_USERS, JSON.stringify(users));
  alert("Đăng ký thành công, chuyển sang đăng nhập nhé.");
  return true;
}

function loginUser(username, password) {
  username = username.trim();
  password = password.trim();

  const users = getUsers();
  for (let i = 0; i < users.length; i++) {
    if (users[i].username === username && users[i].password === password) {
      const current = { username: users[i].username, role: users[i].role };
      localStorage.setItem(KEY_CURRENT_USER, JSON.stringify(current));
      alert("Đăng nhập thành công: " + current.username);
      return true;
    }
  }

  alert("Sai tên đăng nhập hoặc mật khẩu.");
  return false;
}

function logoutUser() {
  localStorage.removeItem(KEY_CURRENT_USER);
  alert("Đã đăng xuất.");
}
