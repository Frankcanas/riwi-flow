import loginHtml from './views/login.html?raw';
import boardHtml from './views/board.html?raw';
import usersHtml from './views/users.html?raw';
import { setupAuth, getCurrentUser } from './auth.js';
import { setupBoard } from './kanban.js';
import { setupUsers } from './users.js';

const app = document.getElementById('app');

function extractBodyClasses(htmlString) {
  const match = htmlString.match(/<body[^>]*class="([^"]*)"/i);
  return match ? match[1] : '';
}

function extractBodyContent(htmlString) {
  const match = htmlString.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  return match ? match[1] : htmlString;
}

class Router {
  constructor() {
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  }

  navigate(path) {
    window.location.hash = path;
  }

  async handleRoute() {
    const hash = window.location.hash || '#/login';
    const user = getCurrentUser();

    if (hash === '#/login') {
      if (user) {
        this.navigate('#/board');
        return;
      }
      document.body.className = extractBodyClasses(loginHtml);
      app.innerHTML = extractBodyContent(loginHtml);
      setupAuth(this);
    } 
    else if (hash === '#/board') {
      if (!user) {
        this.navigate('#/login');
        return;
      }
      document.body.className = extractBodyClasses(boardHtml);
      app.innerHTML = extractBodyContent(boardHtml);
      await setupBoard(this);
    }
    else if (hash === '#/users') {
      if (!user || user.role !== 'admin') {
        this.navigate('#/board');
        return;
      }
      document.body.className = extractBodyClasses(usersHtml);
      app.innerHTML = extractBodyContent(usersHtml);
      await setupUsers(this);
    }
  }
}

const router = new Router();
