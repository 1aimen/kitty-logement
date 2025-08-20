

import nodemailer from 'nodemailer';
import smtpTransport from 'nodemailer-smtp-transport';
import { readFile } from 'fs/promises';



const newItemsPath = '../new_items.json';

let newItems = [];
try {
  const data = await readFile(newItemsPath, 'utf-8');
  newItems = JSON.parse(data);
} catch (err) {
  console.error('❌ Failed to read new_items.json:', err);
  process.exit(1);
}

// Step 2: Format the content
const formattedContent = newItems.map((item, i) => `${i + 1}. ${item}`).join('\n');
















var transport = nodemailer.createTransport(smtpTransport({
    service: 'gmail',
    auth: {
        user: 'zainakirikou@gmail.com',
    pass: 'bkhj xvzd zbla ezdo'
    }
}));



const mailOptions = {
  from: 'zainakirikou@gmail.com',
  to: 'aimensouheibbennacer@gmail.com',
  subject: 'New logement',
  text: `Zaina voila les logements :\n\n${formattedContent}`
};

transport.sendMail(mailOptions, function(error, info) {
  if (error) {
    console.error('❌ Email failed:', error);
  } else {
    console.log('✅ Email sent:', info.response);
  }
});











