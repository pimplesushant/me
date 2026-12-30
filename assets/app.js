const BLACKLISTED_KEY_CODES = [38];
const COMMANDS = {
    help: "Supported commands: <span class=\"code\">about</span>, " +
        "<span class=\"code\">experience</span>, " +
        "<span class=\"code\">education</span>, " +
        "<span class=\"code\">skills</span>, ",
    about: "Hello 👋<br>As the domain suggests, my name is Sushant. I'm web developer currently living in Pune 🇮🇳. " +
        "I graduated from University of Pune. My favorite subjects at university were all the ones related with web development. " +
        "The main reason I am passionate about helping others with code that I create, is that I can leverage my creativity, " +
        "because there are so many ways to achieve the same goal when you code and I like to find the optimal one for each scenario. <br>" +
        "I am a good listener and always ready to help. You can get in touch with me on the networks in sidebar. I'd love to hear from you.",
    skills: "<span class=\"code\">Languages : </span> PHP, JavaScript, Python, HTML<br>\n" +
        "<span class=\"code\">Technologies : </span> Git, Docker, Linux, Apache, MySQL<br>\n" +
        "<span class=\"code\">Frameworks : </span> Laravel, CodeIgniter, Bootstrap, jQuery, WordPress<br>\n" +
        "<span class=\"code\">Tools & IDE's: </span> PhpStorm, Notepad++, JIRA, Slack<br>",
    education: "University of Pune<br>&#8618; Master of Computer Application — Emphasis in Web Development <br>" +
        "SRTM University, Nanded<br>&#8618; Bachelor of Computer Application — Emphasis in Computer Programming <br>",
    resume: "<a href='http://pimplesushant.in/SushantPimpleProfile.pdf' class='success link'>SushantPimpleProfile.pdf</a>",
    experience: "Cybage Software Pvt Ltd, Pune, 🇮🇳 <br>&#8618; <small>System Analyst - Since Jun. 2020</small><br>" +
        "Perennial Systems, Pune, 🇮🇳 <br>&#8618; <small>Sr. Associate in Development Track - Nov. 2017 - Apr. 2020</small><br>" +
        "Wayzon Technoloy Services Pvt Ltd, Pune, 🇮🇳 <br>&#8618; <small>Sr. PHP Developer - Jul. 2017 - Oct. 2017</small><br>" +
        "Artistize, Pune, 🇮🇳 <br>&#8618; <small>Associate Developer - Mar. 2017 - Jun. 2017</small><br>" +
        "Dynamisch IT Pvt Ltd, Pune, 🇮🇳 <br>&#8618; <small>Software Engineer - Jul. 2013 - Feb. 2017</small><br>" +
        "Creator IT TechSol Pvt Ltd, Pune, 🇮🇳 <br>&#8618; <small>Trainee ​Software Engineer - Jan. 2013 - Jun. 2013</small><br>" +
        "WhatsApp Inc. <br>&#8618; <small>Translator in Marathi - Jul. 2016</small>"
};
let userInput, terminalOutput;
let notesPromise;
let notesById = {};
let notesLoadError = false;

COMMANDS.help += "<span class=\"code\">notes</span>, or <span class=\"code\">notes &lt;id&gt;</span>";

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
}[character]));

const loadNotes = () => fetch('assets/notes.json')
    .then(response => {
        if (!response.ok) {
            throw new Error(`Could not load notes (${response.status}).`);
        }
        return response.json();
    })
    .then(notes => {
        if (!Array.isArray(notes)) {
            throw new Error('Notes data must be a list.');
        }
        notesById = notes.reduce((result, note) => {
            if (note && typeof note.id === 'string') {
                result[note.id.toLowerCase()] = note;
            }
            return result;
        }, {});
        return notes;
    });

const renderSidebarNotes = (notes) => {
    const container = document.getElementById('notes-list');
    if (!container) {
        return;
    }

    container.textContent = '';
    notes.forEach(note => {
        const article = document.createElement('article');
        article.className = 'sidebar-note';

        const metadata = document.createElement('small');
        metadata.textContent = `${note.date || ''}${note.tag ? ` · #${note.tag}` : ''}`;

        const title = document.createElement('h3');
        title.textContent = note.title || 'Untitled note';

        const summary = document.createElement('p');
        summary.textContent = note.summary || '';

        article.append(metadata, title, summary);
        container.appendChild(article);
    });
};

const appendTerminalOutput = (html) => {
    terminalOutput.insertAdjacentHTML('beforeend', `<div class="terminal-line">${html}</div>`);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
};

const openNote = (id, popup) => {
    const url = `notes.html?id=${encodeURIComponent(id)}`;
    if (popup) {
        popup.location.href = url;
    } else {
        const openedWindow = window.open(url, '_blank');
        if (openedWindow) {
            openedWindow.opener = null;
            return;
        }
        appendTerminalOutput(`Popup blocked. <a href="${escapeHtml(url)}" target="_blank" rel="noopener">Open note ${escapeHtml(id)}</a>.`);
    }
};

const app = () => {
    userInput = document.getElementById('userInput');
    terminalOutput = document.getElementById('terminalOutput');
    document.getElementById('dummyKeyboard').focus();
    notesPromise = loadNotes()
        .then(notes => {
            renderSidebarNotes(notes);
            return notes;
        })
        .catch(() => {
            notesLoadError = true;
            const container = document.getElementById('notes-list');
            if (container) {
                container.textContent = 'Could not load notes.';
            }
            return [];
        });
};

const execute = function executeCommand(input) {
    const command = input.trim().toLowerCase();
    if (command.length === 0) {
        return;
    }
    appendTerminalOutput(`<span class="success">➜</span> <span class="directory">~</span> ${escapeHtml(command)}`);

    if (command === 'clear') {
        terminalOutput.innerHTML = '';
    } else if (command === 'notes') {
        notesPromise.then(notes => {
            if (notesLoadError) {
                appendTerminalOutput('Could not load notes.');
                return;
            }
            if (notes.length === 0) {
                appendTerminalOutput('No notes available.');
                return;
            }
            appendTerminalOutput('Available notes (enter an ID to open it):');
            notes.forEach(note => {
                appendTerminalOutput(`<span class="code">${escapeHtml(note.id)}</span> — ${escapeHtml(note.date)} — ${escapeHtml(note.title)}`);
            });
        });
    } else if (command.indexOf('notes ') === 0) {
        const id = command.slice(6).trim();
        if (!id) {
            appendTerminalOutput('Usage: notes &lt;id&gt;');
        } else {
            const popup = window.open('about:blank', '_blank');
            if (popup) {
                popup.opener = null;
            }
            notesPromise.then(notes => {
                if (notesLoadError) {
                    if (popup) {
                        popup.close();
                    }
                    appendTerminalOutput('Could not load notes.');
                    return;
                }
                if (!notesById[id]) {
                    if (popup) {
                        popup.close();
                    }
                    appendTerminalOutput(`No note found with ID: ${escapeHtml(id)}`);
                    return;
                }
                openNote(notesById[id].id, popup);
            });
        }
    } else if (notesById[command]) {
        openNote(notesById[command].id);
    } else if (!Object.prototype.hasOwnProperty.call(COMMANDS, command)) {
        appendTerminalOutput(`no such command: ${escapeHtml(command)}`);
    } else {
        appendTerminalOutput(COMMANDS[command]);
    }

}

const key = function keyEvent(e) {
    const input = userInput.innerHTML;

    if (BLACKLISTED_KEY_CODES.includes(e.keyCode)) {
        return;
    }

    if (e.key === "Enter") {
        execute(input);
        userInput.innerHTML = '';
        return;
    }

    userInput.innerHTML = input + e.key;
}

const backspace = function backSpaceKeyEvent(e) {
    if (e.keyCode !== 8 && e.keyCode !== 46) {
        return;
    }
    userInput.innerHTML = userInput.innerHTML.slice(0, userInput.innerHTML.length - 1);
}

document.addEventListener('keydown', backspace);
document.addEventListener('keypress', key);
document.addEventListener('DOMContentLoaded', app);
