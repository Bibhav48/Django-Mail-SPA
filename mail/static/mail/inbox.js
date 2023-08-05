document.addEventListener('DOMContentLoaded', function() {

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);
  document.querySelector("#compose-form").addEventListener('submit', (event) => send_email(event));

  // By default, load the inbox
  load_mailbox('inbox');
});

function compose_email() {

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
}

function load_mailbox(mailbox) {
  
  // Show the mailbox and hide other views
  let emails_div = common_mailbox(mailbox);

  fetch(`/emails/${mailbox}`)
    .then((response) => response.json())
    .then((emails) => {
      // Print emails
      if (emails.length === 0) {
        emails_div.innerHTML = "<h5>No emails found</h5>";
      }
      emails.forEach((email) => {
        const emailCard = document.createElement('div');
        emailCard.classList.add('card', 'mb-3');

        emailCard.addEventListener("click", (event) => {
          load_email(event,email.id);
        });
        
        const cardHeader = document.createElement('div');
        cardHeader.classList.add('card-header');
        cardHeader.textContent = mailbox === 'sent' ? 'To: ' + email.recipients : 'From: ' + email.sender;
        cardHeader.style.backgroundColor = email.read? 'darkgray' : '';

        const cardBody = document.createElement('div');
        cardBody.classList.add('card-body');
        cardBody.style.backgroundColor = email.read? 'lightgray' : 'white';
        
        const cardTitle = document.createElement('h5');
        cardTitle.classList.add('card-title');
        cardTitle.textContent = email.subject;
        
        if (mailbox != "sent") {
          const archiveButton = document.createElement("button");
          archiveButton.classList.add("btn", (email.archived? "btn-outline-success" : "btn-outline-danger"));
          archiveButton.textContent = email.archived?"Unarchive" : "Archive";

          archiveButton.addEventListener("click", () => {
            fetch(`/emails/${email.id}`, {
              method: "PUT",
              body: JSON.stringify({
                archived: !email.archived,
              }),
            })
            .then(() =>load_mailbox('inbox'));
          });

          cardTitle.appendChild(archiveButton);

        }
        const cardText = document.createElement('p');
        cardText.classList.add('card-text');
        cardText.textContent = email.body;
        
        
        cardBody.appendChild(cardTitle);
        cardBody.appendChild(cardText);
        
        emailCard.appendChild(cardHeader);
        emailCard.appendChild(cardBody);
        
        emails_div.appendChild(emailCard);
        
      });
    });
}

function send_email(event) {
  event.preventDefault();

  fetch('/emails', {
    method: 'POST',
    body: JSON.stringify({
        recipients: document.getElementById("compose-recipients").value,
        subject: document.getElementById("compose-subject").value,
        body: document.getElementById("compose-body").value
    })
  })
  .then(response => response.json())
  .then(result => {
      // Print result
      if (result.error){
        let error = document.getElementById("error");
        error.innerHTML = result.error;
        const toastLiveExample = document.querySelector('.toast');
        const toast = new bootstrap.Toast(toastLiveExample);
        toast.show();
      } else{
        load_mailbox('sent');
      }
  });
}

function load_email(event, email_id) {
  if (event.target.tagName != "BUTTON") {
    fetch(`/emails/${email_id}`)
      .then((response) => response.json())
      .then((email) => {
        email.timestamp = toLocalTime(email.timestamp);

        const emails_div = common_mailbox("");
        const main = document.createElement("div");
        const dataList = [
          ["From", "sender"],
          ["To", "recipients"],
          ["Subject", "subject"],
          ["Timestamp", "timestamp"],
        ];
        dataList.forEach((val) => {
          const view = val[0];
          val = val[1];
          const p = document.createElement("div");
          const strong = document.createElement("strong");
          strong.innerHTML = view + ": ";
          p.appendChild(strong);
          p.innerHTML += email[val];
          main.appendChild(p);
        });
        const reply_btn = document.createElement("button");
        reply_btn.classList.add("btn", "btn-outline-primary");
        reply_btn.textContent = "Reply";
        main.appendChild(reply_btn);

        main.appendChild(document.createElement("hr"));
        const body = document.createElement("div");
        body.innerHTML += email.body;
        body.style.whiteSpace = "pre-wrap";
        main.appendChild(body);
        emails_div.appendChild(main);

        reply_btn.addEventListener("click", () => {
          compose_email();
          document.getElementById("compose-recipients").value = email.sender;
          document.getElementById("compose-subject").value = (email.subject.startsWith("Re:") ? "" : "Re: ") + email.subject;
          document.getElementById("compose-body").value = "\n".repeat(3);
          document.getElementById("compose-body").value +=
            "On " +
            toLocalTime(email.timestamp) +
            ", " +
            email.sender +
            " wrote:\n";
          document.getElementById("compose-body").value += email.body;
        });
        if (!email.read) {
          fetch(`/emails/${email.id}`, {
            method: "PUT",
            body: JSON.stringify({
              read: true,
            }),
          });
        }
      });
  }
}

function common_mailbox(mailbox) {
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';

  // Show the mailbox name
  const emails_div = document.querySelector('#emails-view');
  document.querySelector('#emails-view').innerHTML = mailbox?`<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`:"";
  return emails_div;
}

function toLocalTime(timestamp) {
  var date = new Date(timestamp +" GMT");

  // Format the date in 12-hour format
  var options = {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true, // Use 12-hour format
  };

  var localFormattedDate = date.toLocaleString("en-US", options);
  console.log(timestamp,localFormattedDate);
  return localFormattedDate;
}