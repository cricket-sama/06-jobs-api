import {
  inputEnabled,
  setDiv,
  message,
  setToken,
  token,
  enableInput,
} from './index.js';
import { showLoginRegister } from './loginRegister.js';
import { showAddEdit } from './addEdit.js';

let friendsDiv = null;
let friendsTable = null;
let friendsTableHeader = null;

export const handleFriends = () => {
  friendsDiv = document.getElementById('friends');
  const logoff = document.getElementById('logoff');
  const addFriend = document.getElementById('add-friend');
  friendsTable = document.getElementById('friends-table');
  friendsTableHeader = document.getElementById('friends-table-header');

  friendsDiv.addEventListener('click', async (e) => {
    if (inputEnabled && e.target.nodeName === 'BUTTON') {
      if (e.target === addFriend) {
        showAddEdit(null);
      } else if (e.target === logoff) {
        setToken(null);

        message.textContent = 'You have been logged off.';

        friendsTable.replaceChildren([friendsTableHeader]);

        showLoginRegister();
      } else if (e.target.classList.contains('editButton')) {
        message.textContent = '';
        showAddEdit(e.target.dataset.id);
      } else if (e.target.classList.contains('deleteButton')) {
        const id = e.target.dataset.id;
        enableInput(false);
        try {
            const response = await fetch(`/api/v1/friends/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            if (response.ok) {
                message.textContent = 'Friend deleted.';
                showFriends();
            } else {
                const data = await response.json();
                message.textContent = data.msg || 'Delete failed';
            }
        } catch (err) {
            console.error(err);
            message.textContent = 'Communication error while deleting.';
        }
        enableInput(true)
      }
    }
  });
};

export const showFriends = async () => {
  try {
    enableInput(false);

    const response = await fetch('/api/v1/friends', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    let children = [friendsTableHeader];

    if (response.status === 200) {
      if (data.count === 0) {
        friendsTable.replaceChildren(...children); // clear this for safety
      } else {
        for (let i = 0; i < data.friends.length; i++) {
          let rowEntry = document.createElement('tr');

          let editButton = `<td><button type="button" class="editButton" data-id=${data.friends[i]._id}>edit</button></td>`;
          let deleteButton = `<td><button type="button" class="deleteButton" data-id=${data.friends[i]._id}>delete</button></td>`;
          let rowHTML = `
            <td>${data.friends[i].friendName}</td>
            <td>${data.friends[i].birbName}</td>
            <td>${data.friends[i].favoriteColor}</td>
            <div>${editButton}${deleteButton}</div>`;

          rowEntry.innerHTML = rowHTML;
          children.push(rowEntry);
        }
        friendsTable.replaceChildren(...children);
      }
    } else {
      message.textContent = data.msg;
    }
  } catch (err) {
    console.log(err);
    message.textContent = 'A communication error occurred.';
  }
  enableInput(true);
  setDiv(friendsDiv);
};
