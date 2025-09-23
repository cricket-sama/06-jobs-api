import { enableInput, inputEnabled, message, setDiv, token } from './index.js';
import { showFriends } from './friends.js';

let addEditDiv = null;
let friendName = null;
let birbName = null;
let favoriteColor = null;
let addingFriend = null;

export const handleAddEdit = () => {
  addEditDiv = document.getElementById('edit-friend');
  friendName = document.getElementById('friend-name');
  birbName = document.getElementById('birb-name');
  favoriteColor = document.getElementById('favorite-color');
  addingFriend = document.getElementById('adding-friend');
  const editCancel = document.getElementById('edit-cancel');

  addEditDiv.addEventListener('click', async (e) => {
    if (inputEnabled && e.target.nodeName === 'BUTTON') {
      if (e.target === addingFriend) {
        enableInput(false);

        let method = 'POST';
        let url = '/api/v1/friends';

        if (addingFriend.textContent === 'update') {
          method = 'PATCH';
          url = `/api/v1/friends/${addEditDiv.dataset.id}`;
        }

        try {
          const response = await fetch(url, {
            method: method,
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              friendName: friendName.value,
              birbName: birbName.value,
              favoriteColor: favoriteColor.value,
            }),
          });

          const data = await response.json();
          if (response.status === 200 || response.status === 201) {
            if (response.status === 200) {
              // a 200 is expected for a successful update
              message.textContent = 'The job entry was updated.';
            } else {
              // a 201 is expected for a successful create
              message.textContent = 'The job entry was created.';
            }

            friendName.value = '';
            birbName.value = '';
            favoriteColor.value = '';

            showFriends();
          } else {
            message.textContent = data.msg;
          }
        } catch (err) {
          console.log(err);
          message.textContent = 'A communication error occurred.';
        }

        enableInput(true);
      } else if (e.target === editCancel) {
        message.textContent = '';
        showFriends();
      } 
    }
  });
};

export const showAddEdit = async (friendId) => {
  if (!friendId) {
    friendName.value = '';
    birbName.value = '';
    favoriteColor.value = '';
    addingFriend.textContent = 'add';
    message.textContent = '';

    setDiv(addEditDiv);
  } else {
    enableInput(false);

    try {
      const response = await fetch(`/api/v1/friends/${friendId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.status === 200) {
        friendName.value = data.friend.friendName;
        birbName.value = data.friend.birbName;
        favoriteColor.value = data.friend.favoriteColor;
        addingFriend.textContent = 'update';
        message.textContent = '';
        addEditDiv.dataset.id = friendId;

        setDiv(addEditDiv);
      } else {
        // might happen if the list has been updated since last display
        message.textContent = 'The friends entry was not found';
        showFriends();
      }
    } catch (err) {
      console.log(err);
      message.textContent = 'A communications error has occurred.';
      showFriends();
    }

    enableInput(true);
  }
};
