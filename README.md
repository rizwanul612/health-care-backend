##############Undustanding of Docker 
......................

VM (w L M) os
      ^  
     \|/
hypervisor depender
      ^
host pc with windows 11/macos/...


[ 1.ubontu:- run hole need-8gb ram
    processor-4
    HDD 40gb

 2.windows:- run hole need-8 gb ram
   processor-4
   HDD 40gb

 3.host need:-4 gb ram ]


1.vm ware hypervisor er upor deprnd kore host er modhe cole.
2.every virtual machine (windows,linux, ubuntu, MacOs etc Operating System)
computer er hardwar physical server resorce (cpu-4 core 3200mhz ,ram-32gb,ssd,hDD,wifi,ethernet,gpu) use kore cole.
4.Ubuntu এবং Linux হুবহু এক জিনিস নয়, তবে Ubuntu হলো Linux eরই একটি ধরন।
linux হলো মূল অপারেটিং সিস্টেম কার্নেল (Kernel),আর ubuntu হলো সেই Kernel er ওপর ভিত্তি করে তৈরি একটি পূর্ণাঙ্গ অপারেটিং সিস্টেম
 (বা লিনাক্স ডিস্ট্রিবিউশন), যাতে প্রয়োজনীয় সফটওয়্যার, ইউজার টুলস এবং ডেস্কটপ ইন্টারফেস যুক্ত থাকে।

DOCKER Host er upor run kore and hoster er software(ex:windows 11) resorce use kore cole,
computer jdi windows os hoy!docker er kaj golo hobe windows based
computer jdi linux os hoy!docker er kaj golo hobe linux based,
computer jdi MacOs hoy!docker er kaj golo hobe macOs based.
all os use kernel as their core component to bridge software applications and hardware.

..........

   (w L M) os         (light waite Containers) linux er alpine distribution  e node run korbe 
      ^  
     \|/
hypervisor depender    (Docker)
      ^
host pc with windows 11/macos/...

docar er modhe container run hobe.protekti container isolated obostai thakbe, 
container golo same resorce use korbe & ay resorce golo host er kc theke nibe


clint <..............................> Docker engine as server
        coommunication with rest Api

windows/mac/linux er alada kelnel ace,jdi google download korle chan er .ext alada alada windows/linux/mac er jnno because kurnel different.
but linux(obunto distributer build with kurnel) kurnel windows/linux/mac sob jaigay kj kore


kono javascript  docker-test/app.js file k docker hisabe use korte cai ba apnak ay file dite chai kono environment carai tahobe apnr pc te obosoy node install thaka lagbe
, jdi node na thake tahole ata kj korbe na tokhon ata k use korar jnno akti different env te nite hobe jemon browser e run korate paren, index.html file made kore ay app.js file k link kore calate paren.

so jamela dorkr nai use docker: vs code e first kj file name open and write
#Dokerfile:-

FROM node:alpine
COPY: . /app  (linux rood directory te akti folder made hobe name of vs code)
WORKDIR /app (work dir e app.js save korbe)
CMD node app.js (terminal run with file name)

.............
terminal: (-t image taq, docker-test directory name, . current directoty te install)

docker build -t dockerTest .   //; "image build hobe" vs code terminal
docker image ls              // docker image list dekha
docker run docker-test // docker theke image run hotce akhn
---------
now image upload into docker hub and  check from other os machine for there will be set node or not!

cmd terminal open: 
1. docker login                                 | 2.terminal open: docker images from git bash terminal
username: rizvi                                 |  REPOSITORY  TAG    IMAGE ID    CREATED       SIZE
password:                                       | docker-test latesr 56f67cg61  4 minutes ago  174MB
                                                |
3.docker tag 56f67cg61 rizvi/docker-test        |

4. docker images (image file installed on docar hub)
5.docker push rizvi/docker-test
6.docker run rizvi/docker-test (image)----> 1 container build--different os machine

akhn docker hub e docker-test image cole gce akhn ay image k j kono machine theke run korte pari

*others machine ex:windows 11 docker install ace but node install nai, problem holo docker and vm aksathe kaj kore na,
so, microsoft store theke linux obontu os distribution download kore sekhane check korte paren, 
or online server use korbo cloud service linode paid version or play with docker use kore environment test korte pari
new machene for new terminal for docker pull ,download for new virtual machine
7.docker docker pull rizvi/docker-test
8.docker images   (check)
9.docker run rizvi/docker-test  (image)----> 1 container build--different os machine


############## undustanding CI/CD and app hosting AWS ec2
Laptop → GitHub → GitHub Actions(ci/cd robot)-> send Docker → AWS
github action work flow:

CI....continuous intregration
 command git push origin main then,
.check out the code
.install application's depandency
.Lint & code quality check
.run automated test  -> if all tests passed
.security scan       -> no issues reported before going to production
.build the application-> last production created (/dist)

CD...continuous delivery & continuous deployment
.continuous delivery: after all required passed ready for release.before start production deployment, human manually approval
.so, better way is continuous deployment: after all required passed ready for release and production deployment will be happend automatically in aws ec2

gitub action ay kj golo execute kore kuthai?-Thet is Runner(pc ubontu virtual machine host) linux obunto distributer build with kurnel, windows/linux/mac sob jaigay kj kore,
github action runner ci/cd automation jobs exicute korbe, veryfy production build ,in all process instruction writen configuration .github/workflows/ci.yml file a &&
AWS Ec2 hobe aplication hosting server ,real app deploy and run hobe

1.developer-2.github push-3.ci github action-4.review and approval-5.merge into main branch-6.deploy workflow-aws ec2-7.monitoring essue detact-8.alert eng notification-1.developer(fix error solve) ~
yml...
name: Build and Deploy Full-Stack App

on: //configuration file jokhn git hub e main brunch push kori tokhn action trigger hobe
  push:
    branches:
      - main

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest

**deploy aws ec2 machine set up:
AWs account create 
1.search option:ec2 (elastic computing cloud) select
we want to cteat a vertual machine computer create korbo
.EC2>Instances>Lauanch an instance
computer create name: ex-cicd-pc

.application os images: Ubuntu

.instance type: t3.large 2cpu ,8gb ram

.key pair-key.pem create for help my pc connect with ec2 machine to run any command and script doing


ssh er private key download folder e download hoye gelo,public key ec2 kce ace

.configer storage e storage barate pari up to 15gb and number of instances 1 pc 
create security group select, allow ssh trafic from, allow https,http, lunch

. this computer build complete and will connect my local machine, press connect
.ssh clint click, now cmd open doenload folder and select command and pest on terminal

. after connected , write command whoami->ubuntu
.basic command; sudo apt update ;pacage golo referance golo update kore nibe
. sudo apt install -y curl ca-certificates\gnupg tar psmisc
.node js install on machine frome online link
. then ubondo cmd er vitore directory create kora ,first check kuthai aci pwd
. mkdir node-cicd-app
.cd node-cicd-app
.env secret add github
download cat cicd-pc-key.pem-> get private key and set  into git hub secret
ec2 machine command ubondu- ec2 fingerprint link and set into github repo variable

1. GitHub Secrets (Settings -> Secrets and variables -> Actions):
	• AWS_EC2_HOST — Public IP address of your AWS EC2 server
	• AWS_EC2_SSH_KEY — Full contents of your .pem private key file
        . ec2 host finger print
2.Production .env on AWS EC2 (/home/ubuntu/app/.env):
Create this file once on your EC2 server (keep it out of Git):env
DOCKER_USERNAME=your_dockerhub_username
POSTGRES_USER=admin
POSTGRES_PASSWORD=StrongSecretPassword123
POSTGRES_DB=myapp
JWT_SECRET=YourSuperSecretJwtKeyHere
. git add .
git commit -m ""
git push origin main
.public ipv4 address nia browser e click korbo: 18.236.159.92:3000
.ec2 machine e sequrity group e click korbo and edit inbounds roles, add roles click-> 3000 port its a browser port, custom: anywhere ipv4, save

deploy hoye gelo


##############  SKNOLEDGE :Step 1: Development & Packaging (Before the app goes live)

1. Next.js (Frontend): You build a Signup Form (<form>) with email and password inputs.
2. Node + Express (Backend): You create a POST /api/signup route that hashes the password and checks if the email already exists.
3. Prisma + PostgreSQL (Database): You write a schema.prisma file defining a User table (id, email, password). Prisma creates that table inside PostgreSQL.
4. Docker (Packaging): You write two Dockerfiles—one packs Next.js into a self-contained box, and one packs Express + Prisma into a second box.

Step 2: How CI/CD Moves It to the AWS Machine
1. You push your code to GitHub.
2. GitHub Actions (CI/CD) automatically starts a virtual worker computer.
3. That worker tests your code, builds your two Docker images, and uploads them to AWS.
4. It then logs into your AWS Machine (via SSH or AWS ECS), pulls the new Docker boxes,
 runs npx prisma migrate deploy to update the database tables, and starts both containers.
...............................................................................................
• Without Docker: If your AWS Machine has Node v18 installed, but your laptop had Node v22, your app might crash on AWS. Docker forces the AWS Machine to run the exact Node version, files, and settings that worked on your laptop.
• Why AWS Machine: Your personal laptop turns off when you close the lid or lose internet. An AWS Machine is a rented server in a data center with 24/7 power, high-speed internet, and a public IP address so anyone in the world can reach your Next.js and Express containers anytime.
........................................................................................
Nginx হলো আপনার AWS সার্ভারের একমাত্র প্রধান দরজা (Reverse Proxy), যা ইন্টারনেট থেকে আসা ইউজারদের রিকোয়েস্টগুলোকে আলাদা করে সঠিক জায়গায় (Next.js বা Express-এ) পাঠিয়ে দেয়—ফলে ইউজারদের আর :3000 বা :4000 এর মতো পোর্ট নম্বর টাইপ করতে হয় না।
Nginx ছাড়া আপনার ওয়েবসাইট ভিজিট করতে হলে http://your-ip:3000 লিখতে হতো, যা দেখতে অপেশাদার এবং নিরাপত্তার জন্য ঝুঁকিপূর্ণ।

Nginx ব্যবহার করার ৪টি প্রধান কারণ

১. পোর্ট নম্বর (:3000, :4000) লুকানো:
সাধারণ ব্রাউজার ডিফল্টভাবে পোর্ট 80 (HTTP) এবং 443 (HTTPS)-এ কাজ করে। Nginx এই পোর্টগুলোতে ট্রাফিক রিসিভ করে এবং ভেতরে ভেতরে গোপনে আপনার Docker কন্টেইনারগুলোর (3000 ও 4000) কাছে পাঠিয়ে দেয়।
২. ফ্রি HTTPS / SSL সিকিউরিটি (তালা চিহ্ন):
Next.js বা Express সরাসরি SSL সার্টিফিকেট ম্যানেজ করতে পারে না। Nginx-এর সাথে Certbot (Let's Encrypt) যুক্ত করে আপনি একদম ফ্রিতে https://yourdomain.com চালু করতে পারবেন, যা ইউজারের পাসওয়ার্ড ও ডেটা এনক্রিপ্ট করে নিরাপদ রাখে।
৩. CORS এরর দূর করা:
Nginx যখন একই ডোমেইনের অধীনে ://yourdomain.com (Next.js) এবং ://yourdomain.com (Express) দুটোই চালায়, তখন ব্রাউজার এদেরকে একই সার্ভার হিসেবে চেনে। ফলে ফ্রন্টএন্ড থেকে ব্যাকএন্ডে রিকোয়েস্ট পাঠানোর সময় আর কোনো CORS Error আসে না।
৪. সার্ভারের নিরাপত্তা ও গতি বৃদ্ধি:
Nginx ব্যবহার করলে আপনি AWS ফায়ারওয়ালে 3000 এবং 4000 পোর্ট পাবলিকের জন্য বন্ধ করে দিতে পারবেন। ফলে হ্যাকাররা সরাসরি আপনার কন্টেইনারে অ্যাটাক করতে পারবে না; সব রিকোয়েস্ট আগে Nginx-এর ফিল্টার পার হয়ে ভেতরে ঢুকবে।
..........................................................................................
#.VPS (Virtual Private Server) হলো ক্লাউডে ভাড়া নেওয়া আপনার নিজস্ব ভার্চুয়াল কম্পিউটার (যেমন AWS EC2), আর Load Balancer হলো ট্রাফিক পুলিশের মতো একটি সিস্টেম যা হাজার হাজার ইউজারের চাপ একাধিক VPS-এর মধ্যে সমানভাবে ভাগ করে দেয়।

১. VPS (Virtual Private Server) কেন ব্যবহার করা হয়?

আপনার ব্যক্তিগত ল্যাপটপ বন্ধ করলে বা ইন্টারনেট চলে গেলে ওয়েবসাইট অফলাইন হয়ে যাবে। তাই ২৪/৭ ওয়েবসাইট চালু রাখার জন্য VPS ব্যবহার করা হয়।
• নিজস্ব সার্ভার কন্ট্রোল: এটি ক্লাউডের একটি বিশাল ফিজিক্যাল সার্ভারের ভেতরে আপনার জন্য আলাদা করা একটি ভার্চুয়াল মেশিন (যেখানে নিজস্ব RAM, CPU, Storage এবং OS থাকে)।
• Docker ও Nginx চালানোর স্বাধীনতা: শেয়ার্ড হোস্টিংয়ে আপনি নিজের মতো করে Docker, PostgreSQL বা Nginx ইনস্টল করতে পারেন না। কিন্তু VPS-এ আপনার পূর্ণ root এক্সেস থাকে, তাই যেকোনো টেকনোলজি ইনস্টল করা যায়।
• সার্ভার ক্র্যাশ না করা: অন্য কোনো ওয়েবসাইটের ট্রাফিক বাড়লেও আপনার VPS-এর রিসোর্স (RAM/CPU) আলাদা থাকায় আপনার সাইট স্লো হয় না।
(নোট: AWS-এ এই VPS-কেই EC2
....................................................................................
Load Balancer ব্যবহারের ৪টি প্রধান সুবিধা:

১. ট্রাফিক ভাগ করে দেওয়া (High Traffic Handling):
এটি ইউজারদের রিকোয়েস্টগুলোকে একাধিক সার্ভারের (VPS #1, VPS #2, VPS #3) মধ্যে সমানভাবে ভাগ করে দেয়, ফলে কোনো একটি সার্ভারের ওপর অতিরিক্ত চাপ পড়ে না।
২. সার্ভার ডাউন হলেও সাইট চালু রাখা (High Availability):
যদি কোনো কারণে VPS #1 ক্র্যাশ করে বা রিস্টার্ট নেয়, Load Balancer সাথে সাথে সেটি বুঝতে পারে (Health Check) এবং সব ইউজারকে VPS #2 ও VPS #3-এ পাঠিয়ে দেয়। ইউজাররা বুঝতেই পারে না যে একটি সার্ভার নষ্ট হয়েছে।
৩. জিরো-ডাউনটাইম আপডেট (Zero-Downtime Deployment):
নতুন কোড আপডেট করার সময় আপনি একে একে সার্ভার আপডেট করতে পারবেন—যখন VPS #1 আপডেট হচ্ছে, তখন বাকি সার্ভারগুলো ইউজারদের সার্ভিস দিতে থাকবে। ফলে ওয়েবসাইট এক সেকেন্ডের জন্যও বন্ধ হবে না।
৪. সিকিউরিটি ও SSL ম্যানেজমেন্ট:
সব ইউজার সরাসরি আপনার মূল VPS-এর IP জানতে পারে না; তারা শুধু Load Balancer-এর সাথে যুক্ত হয়। এছাড়া SSL সার্টিফিকেট (HTTPS) শুধু Load Balancer-এ সেট করলেই পেছনের সব VPS নিরাপদ থাকে।

সংক্ষেপে পার্থক্য ও সম্পর্ক

• VPS হলো দোকান বা কারখানা—যেখানে আপনার আসল কোড, Docker এবং অ্যাপ্লিকেশন রান করে।
• Load Balancer হলো দোকানের বাইরের ম্যানেজার—যখন কাস্টমার অনেক বেড়ে যায়, তখন সে কাস্টমারদের একাধিক কাউন্টারে ভাগ করে দেয় যাতে লাইন জমে না যায়।
(আপনি প্রজেক্ট শুরু করার সময় ১টি VPS (EC2) দিয়েই শুরু করবেন; পরবর্তীতে ইউজার অনেক বাড়লে Load Balancer যুক্ত করবেন।)
আপনি কি জানতে চান:
• আপনার প্রজেক্টের শুরুতে কোন কনফিগারেশনের VPS (RAM/CPU) নেওয়া উচিত এবং খরচ কেমন হতে পারে?
• নাকি Nginx দিয়ে কীভাবে লোকালি বা সার্ভারে Load Balancing সেটআপ করা হয় তা দেখতে চান?

..........................................................................................
সংক্ষেপে মনে রাখার সূত্র

• কোড পাঠানোর চেইন: Laptop → GitHub → GitHub Actions(ci/cd robot)-> send Docker → AWS

• ইউজার ব্যবহারের চেইন: User(50k) → Load Balancer|→ 1 AWS → Nginx → (Next.js container)
                                      25k| vps ec2        \->(Express container) → Prisma → PostgreSQL
                                       + |
                                      25k|→ 2 AWS → Nginx → (Next.js container)                                                
                                           vps ec2        \->(Express container) → Prisma → PostgreSQL

2 ti alada vps aws/ec2 server e akoi app cholce trafiq vagkore neoa loadbalence er madhome
................................................................

CI/CD (Continuous Integration / Continuous Deployment) হলো এমন একটি অটোমেটেড বা স্বয়ংক্রিয় ব্যবস্থা, যেখানে আপনি ল্যাপটপে কোড লিখে GitHub-এ পুশ (git push) করার সাথে সাথেই কোনো মানুষের সাহায্য ছাড়াই আপনার ওয়েবসাইটটি টেস্ট হয়ে নতুন ভার্সনে আপডেট হয়ে যায়।
সহজ বাংলায় পুরো CI/CD Workflow কীভাবে কাজ করে তা ২টি ভাগে ভাগ করে নিচে দেখানো হলো:

১. CI (Continuous Integration) — কোড চেক ও বিল্ড করা

আপনি যখনই কোনো নতুন ফিচার লিখে বা বাগ ফিক্স করে GitHub-এ কোড পাঠান, তখনই CI অংশটি কাজ শুরু করে। এর মূল কাজ হলো কোডে কোনো ভুল আছে কি না তা যাচাই করা।
• ধাপ ১ (Trigger): আপনি ল্যাপটপ থেকে git push origin main কমান্ড দিলেন।
• ধাপ ২ (Worker চালু হওয়া): GitHub Actions সাথে সাথে ক্লাউডে একটি অস্থায়ী ভার্চুয়াল কম্পিউটার (Ubuntu Worker) চালু করে এবং আপনার কোড সেখানে ডাউনলোড করে।
• ধাপ ৩ (Testing & Linting): সেই ভার্চুয়াল কম্পিউটারে অটোমেটিক npm install এবং npm test চলে। কোডে কোনো টাইপো, সিনট্যাক্স এরর বা লজিক্যাল ভুল থাকলে প্রক্রিয়াটি এখানেই থেমে যাবে এবং আপনাকে ইমেইলে অ্যালার্ট দেবে (ফলে ভাঙা কোড কখনোই লাইভ সার্ভারে যাবে না)।
• ধাপ ৪ (Docker Build): সব টেস্ট পাস করলে, GitHub Actions আপনার Dockerfile পড়ে Next.js এবং Express-এর নতুন দুটি Docker ইমেজ (প্যাকেট) তৈরি করে।

২. CD (Continuous Deployment) — লাইভ সার্ভারে পাঠানো

কোড নির্ভুল প্রমাণিত হওয়ার পর CD অংশটি শুরু হয়। এর মূল কাজ হলো তৈরি হওয়া নতুন প্যাকেটগুলো আপনার AWS সার্ভারে পৌঁছে দিয়ে ওয়েবসাইট আপডেট করা।
• ধাপ ৫ (Registry-তে আপলোড): তৈরি হওয়া নতুন Docker ইমেজ দুটি Docker Hub বা AWS ECR-এ আপলোড করে রাখা হয়।
• ধাপ ৬ (AWS সার্ভারে প্রবেশ): GitHub Actions গোপন পাসওয়ার্ড (SSH Key) ব্যবহার করে স্বয়ংক্রিয়ভাবে আপনার AWS EC2 সার্ভারে লগইন করে।
• ধাপ ৭ (Database আপডেট): ডাটাবেসে নতুন কোনো টেবিল বা কলাম যোগ করা হয়ে থাকলে, সেটি npx prisma migrate deploy কমান্ড চালিয়ে নিরাপদভাবে PostgreSQL আপডেট করে।
• ধাপ ৮ (Restart & Live): সর্বশেষ, AWS সার্ভার নতুন Docker ইমেজগুলো ডাউনলোড (docker compose pull) করে পুরনো কন্টেইনার বন্ধ করে নতুন কন্টেইনার চালু (docker compose up -d) করে দেয়।


লাইভ অ্যাপ্লিকেশনে কোনো সমস্যা হলে আতঙ্কিত না হয়ে বাইরে থেকে ভেতরের দিকে (Outside-In) চেক করতে হয়—অর্থাৎ Browser → Nginx/AWS → Docker → Express/Next.js → Database এই সিরিয়াল অনুযায়ী চেক করলে ২-৩ মিনিটের মধ্যেই আসল কারণ ধরা পড়ে।
....................................................................

my-fullstack-app/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions CI/CD অটোমেশন
├── nginx/
│   └── nginx.conf              # Nginx রিভার্স প্রক্সি ও লোড ব্যালেন্সিং কনফিগ
├── backend/
│   ├── prisma/
│   │   └── schema.prisma       # ডাটাবেস মডেল
│   ├── src/                    # Express API কোড
│   ├── Dockerfile              # ব্যাকএন্ড ডকার ফাইল
│   └── package.json
├── frontend/
│   ├── app/                    # Next.js পেজ ও কম্পোনেন্ট
│   ├── Dockerfile              # ফ্রন্টএন্ড ডকার ফাইল
│   └── package.json
├── .env                        # পাসওয়ার্ড ও সিক্রেট কী (Git-এ আপলোড করবেন না)
├── .gitignore                  # .env এবং node_modules ইগনোর করার জন্য
└── docker-compose.yml          # Nginx + Frontend + Backend + Postgres একসাথে চালানোর ফাইল

deploy.yml ..........................
name: Build and Deploy Full-Stack App

on:
  push:
    branches:
      - main

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest

    steps:
      # 1. Checkout repository code
      - name: Checkout Code
        uses: actions/checkout@v4

      # 2. Log in to Docker Hub
      - name: Login to Docker Hub
        uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}

      # 3. Build & Push Express + Prisma Backend Image
      - name: Build and Push Backend
        uses: docker/build-push-action@v5
        with:
          context: ./backend
          push: true
          tags: ${{ secrets.DOCKER_USERNAME }}/my-backend:latest

      # 4. Build & Push Next.js Frontend Image
      - name: Build and Push Frontend
        uses: docker/build-push-action@v5
        with:
          context: ./frontend
          push: true
          tags: ${{ secrets.DOCKER_USERNAME }}/my-frontend:latest

      # 5. Copy updated docker-compose.yml & nginx.conf to AWS EC2
      - name: Copy Config Files to AWS EC2
        uses: appleboy/scp-action@v0.1.7
        with:
          host: ${{ secrets.AWS_EC2_HOST }}
          username: ubuntu
          key: ${{ secrets.AWS_EC2_SSH_KEY }}
          source: "docker-compose.yml,nginx/nginx.conf"
          target: "/home/ubuntu/app"

      # 6. Pull new images, update containers & run Prisma migrations
      - name: Deploy on AWS EC2
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.AWS_EC2_HOST }}
          username: ubuntu
          key: ${{ secrets.AWS_EC2_SSH_KEY }}
          script: |
            cd /home/ubuntu/app
            docker compose pull
            docker compose up -d --remove-orphans
            docker compose exec -T backend npx prisma migrate deploy
            docker image prune -f

docker-compose.yml...................................................
services:
  nginx:
    image: nginx:alpine
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - frontend
      - backend

  frontend:
    image: ${DOCKER_USERNAME}/my-frontend:latest
    restart: always
    expose:
      - "3000"
    depends_on:
      - backend

  backend:
    image: ${DOCKER_USERNAME}/my-backend:latest
    restart: always
    expose:
      - "4000"
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - postgres

  postgres:
    image: postgres:16-alpine
    restart: always
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:


nginx/nginx.conf.........................................................................................
worker_processes auto;

events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    # 1. Performance & File Upload Limits
    sendfile on;
    keepalive_timeout 65;
    client_max_body_size 20M; # Allows up to 20MB image/file uploads

    # 2. Gzip Compression (Makes Next.js & API responses load faster)
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # 3. Load Balancing & Failover Groups (Works with 1 or multiple replicas)
    upstream frontend_servers {
        least_conn;
        server frontend:3000 max_fails=2 fail_timeout=10s;
    }

    upstream backend_servers {
        least_conn;
        server backend:4000 max_fails=2 fail_timeout=10s;
    }

    server {
        listen 80;
        server_name yourdomain.com ://yourdomain.com; # Replace with your domain or EC2 IP

        # 4. Route API requests (/api/...) to Express Backend
        location /api/ {
            proxy_pass http://backend_servers;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;

            # Timeouts (Prevents 504 errors on slightly longer DB queries)
            proxy_connect_timeout 60s;
            proxy_send_timeout 60s;
            proxy_read_timeout 60s;
        }

        # 5. Route all other requests (/...) to Next.js Frontend
        location / {
            proxy_pass http://frontend_servers;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }
    }
}
