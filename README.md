# Encrypted Task Manager

This repository now includes a browser-based demo that can be deployed as a Java web app, as well as the original terminal application.

## Live Demo Web App

The browser demo recreates the original black terminal interface and command prompt. It is served by Spring Boot and ready to deploy to Render using the included `Dockerfile`.

### Run locally

* Java 21 or higher
* Maven 3.9 or higher

```powershell
mvn spring-boot:run
```

Open `http://localhost:8080`.

### Deploy to Render

1. Push this repository to GitHub.
2. In Render, create a **New Web Service** and connect this repository.
3. Select **Docker** as the runtime and deploy.
4. Once the service is live, copy its HTTPS URL into your portfolio's demo-link field.

Render builds the app from the repository's `Dockerfile` and supplies the `PORT` environment variable automatically.

### Demo privacy

The web demo does not send tasks or passphrases to the server. It encrypts task data in the browser with AES-GCM and stores the ciphertext in that browser's local storage. Each browser has its own vault; a visitor needs their passphrase to unlock it. The passphrase cannot be recovered, and clearing site data removes the vault. The original terminal app's XOR encryption is separate and should not be treated as secure encryption.

At the terminal prompt, run `xor-demo` to try the original repeated-key XOR transform on sample text. The demo only displays a Base64 result and its decoded text; it does not save the sample or use XOR for task data. This demonstrates the learning experiment while keeping AES-GCM as the only vault encryption.

## Original Terminal App

A lightweight, Java-based terminal application designed to manage your daily activities. It stores tasks in a local `.txt` file.

A lightweight, Java-based terminal application designed to manage your daily activities with a focus on privacy. This application stores your tasks in a local `.txt` file, but uses encryption to ensure your data remains unreadable to anyone opening the file directly.

##  Features
* **Encrypted Storage:** All tasks are encrypted after saving using "save" before being written to `Task.txt`.
* **Decryption:** Tasks are decrypted when the password is correct and the Tasks.txt file is scanned.
* **Terminal Interface:** A clean, command-line interface.
* **Persistent Data:** Tasks are saved locally and persist between sessions.

##  Commands
* `add`: Create a new task.
* `print`: Display your current task list.
* `remove`: Delete a specific task from your list.
* `save`: Writes encrypted tasks to Tasks.txt.
* `help`: View the command menu.
* `exit`: Ends the session.

## Encryption 
I decided to encrypt and decrypt myself using XOR on the bytes of the task and private key.
This helped me better understand how encryption worked. 

##  Getting Started

### Prerequisites
* Java Development Kit (JDK) 15 or higher (Uses Text Blocks).

### Navigate to the folder:
cd taskmanagerEncryption
### Compile the source files:
javac main.java tasks.java
### Run the application
java main

## Showcase
### Opening application

<img width="1912" height="980" alt="image" src="https://github.com/user-attachments/assets/9f3ca8f2-ec13-4138-a098-d2d11562add3" />

### Logging in 

<img width="1911" height="981" alt="image" src="https://github.com/user-attachments/assets/ac33b60c-36c5-4b92-9772-71daf3f9292b" />

### Printing tasks

<img width="1915" height="981" alt="image" src="https://github.com/user-attachments/assets/fae0e2f4-6214-4da4-ab53-6dbbfb3cbcb1" />
<img width="1917" height="977" alt="image" src="https://github.com/user-attachments/assets/6ad27361-c27e-4dbe-8b92-2ba37456bb60" />

### Adding task

<img width="1917" height="978" alt="image" src="https://github.com/user-attachments/assets/c8f3d42e-5571-4818-86ac-6e0888db9d5e" />

### Invalid inputs

<img width="1915" height="975" alt="image" src="https://github.com/user-attachments/assets/2f80eaab-7531-4f83-86c1-3f47d8352b67" />

### Help command

<img width="1917" height="978" alt="image" src="https://github.com/user-attachments/assets/5c37222f-8246-4396-b799-758e828b3def" />

### Save and Exit application

<img width="1911" height="972" alt="image" src="https://github.com/user-attachments/assets/aefed5fa-f1a6-4746-9aee-fa07d94993ec" />

### ### Example of txt file with encrypted tasks

<img width="1915" height="1020" alt="image" src="https://github.com/user-attachments/assets/4d34e417-a857-4ec2-a360-9d42a523b1f4" />











