# ADVSMART IA - Guia Completo de Instalação

## 🖥️ Sistema Operacional Recomendado

**Ubuntu Server 22.04 LTS (Jammy Jellyfish)**

### Por que Ubuntu Server 22.04 LTS?
- ✅ **Estabilidade**: Versão LTS com suporte até abril de 2027
- ✅ **Performance**: Otimizado para servidores
- ✅ **Compatibilidade**: Excelente suporte para Node.js e PostgreSQL
- ✅ **Segurança**: Updates regulares e patches de segurança
- ✅ **Comunidade**: Grande base de conhecimento e suporte
- ✅ **Recursos**: Consome poucos recursos do servidor

### Requisitos Mínimos de Hardware
- **CPU**: 2 vCPUs (recomendado: 4 vCPUs)
- **RAM**: 4GB (recomendado: 8GB)
- **Armazenamento**: 40GB SSD (recomendado: 80GB SSD)
- **Bandwidth**: Mínimo 1TB/mês

### Alternativas Compatíveis
- **Debian 11/12**: Também muito estável
- **CentOS Stream 9**: Para quem prefere Red Hat
- **Rocky Linux 9**: Alternativa ao CentOS
- **Fedora Server**: Mais atual, mas menos estável para produção

---

## 🚀 Instalação Completa do ADVSMART IA

### Passo 1: Preparação do Sistema

#### 1.1 Conectar ao servidor
```bash
ssh root@seu-ip-servidor
# ou
ssh usuario@seu-ip-servidor
```

#### 1.2 Atualizar o sistema
```bash
sudo apt update && sudo apt upgrade -y
```

#### 1.3 Instalar ferramentas essenciais
```bash
sudo apt install -y curl wget git nano vim unzip software-properties-common apt-transport-https ca-certificates gnupg lsb-release
```

#### 1.4 Configurar fuso horário (opcional)
```bash
sudo timedatectl set-timezone America/Sao_Paulo
```

#### 1.5 Criar usuário para a aplicação (recomendado)
```bash
# Como root
adduser advsmart
usermod -aG sudo advsmart

# Trocar para o usuário
su - advsmart
cd ~
```

### Passo 2: Instalar Node.js

#### 2.1 Instalar Node.js 20.x (LTS)
```bash
# Adicionar repositório NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Instalar Node.js
sudo apt-get install -y nodejs

# Verificar instalação
node --version  # Deve mostrar v20.x.x
npm --version   # Deve mostrar versão do npm
```

#### 2.2 Instalar PM2 (Process Manager)
```bash
sudo npm install -g pm2
```

### Passo 3: Instalar PostgreSQL

#### 3.1 Instalar PostgreSQL 14
```bash
sudo apt install -y postgresql postgresql-contrib postgresql-client
```

#### 3.2 Configurar PostgreSQL
```bash
# Iniciar PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Acessar console do PostgreSQL
sudo -u postgres psql

# No console PostgreSQL, executar:
```

```sql
-- Criar banco de dados
CREATE DATABASE advsmart_ia;

-- Criar usuário
CREATE USER advsmart_user WITH ENCRYPTED PASSWORD 'SuaSenhaForteAqui123!';

-- Conceder privilégios
GRANT ALL PRIVILEGES ON DATABASE advsmart_ia TO advsmart_user;
GRANT ALL ON SCHEMA public TO advsmart_user;
ALTER USER advsmart_user CREATEDB;

-- Sair
\q
```

#### 3.3 Configurar acesso ao PostgreSQL
```bash
# Editar arquivo de configuração
sudo nano /etc/postgresql/14/main/postgresql.conf

# Encontrar e alterar:
# listen_addresses = 'localhost'        # apenas local
# ou
# listen_addresses = '*'                # acesso remoto (cuidado!)

# Configurar autenticação
sudo nano /etc/postgresql/14/main/pg_hba.conf

# Adicionar linha (para acesso local):
local   advsmart_ia     advsmart_user                     md5

# Reiniciar PostgreSQL
sudo systemctl restart postgresql
```

#### 3.4 Testar conexão
```bash
psql -U advsmart_user -h localhost -d advsmart_ia
# Digite a senha quando solicitado
# Se conectar com sucesso, digite \q para sair
```

### Passo 4: Preparar Aplicação

#### 4.1 Criar diretório da aplicação
```bash
mkdir -p ~/advsmart-ia
cd ~/advsmart-ia
```

#### 4.2 Fazer upload dos arquivos
**Opção A: Via Git (se disponível)**
```bash
git clone https://github.com/seu-usuario/advsmart-ia.git .
```

**Opção B: Via SCP/SFTP**
```bash
# Do seu computador local, enviar arquivos:
scp -r ./advsmart-ia/* usuario@seu-ip:/home/advsmart/advsmart-ia/

# Ou usar um cliente SFTP como FileZilla, WinSCP, etc.
```

**Opção C: Via zip**
```bash
# Upload do arquivo zip e extrair
unzip advsmart-ia.zip
mv advsmart-ia/* .
rm -rf advsmart-ia advsmart-ia.zip
```

#### 4.3 Verificar estrutura dos arquivos
```bash
ls -la
# Deve mostrar: client/, server/, shared/, package.json, etc.
```

### Passo 5: Configurar Variáveis de Ambiente

#### 5.1 Criar arquivo .env
```bash
nano .env
```

#### 5.2 Configurar variáveis (copie e cole):
```env
# Ambiente
NODE_ENV=production
PORT=3000

# Database
DATABASE_URL=postgresql://advsmart_user:SuaSenhaForteAqui123!@localhost:5432/advsmart_ia
PGHOST=localhost
PGPORT=5432
PGDATABASE=advsmart_ia
PGUSER=advsmart_user
PGPASSWORD=SuaSenhaForteAqui123!

# Session Secret (gere uma chave forte)
SESSION_SECRET=sua_chave_secreta_muito_forte_de_32_caracteres_ou_mais_aqui

# APIs Necessárias
PERPLEXITY_API_KEY=sua_chave_perplexity_api_aqui
DISCORD_BOT_TOKEN=seu_token_discord_aqui
DISCORD_CLIENT_ID=seu_client_id_discord_aqui
DISCORD_CLIENT_SECRET=seu_client_secret_discord_aqui

# Opcional
OPENAI_API_KEY=sua_chave_openai_se_necessario
```

**⚠️ IMPORTANTE**: Substitua todas as senhas e chaves pelos valores reais!

### Passo 6: Instalar Dependências e Configurar

#### 6.1 Instalar dependências npm
```bash
npm install
```

#### 6.2 Executar migrations do banco
```bash
npm run db:migrate
```

#### 6.3 Fazer build da aplicação
```bash
npm run build
```

#### 6.4 Testar aplicação localmente
```bash
npm start
# Deve iniciar sem erros
# Pressione Ctrl+C para parar
```

### Passo 7: Configurar PM2

#### 7.1 Criar arquivo de configuração PM2
```bash
nano ecosystem.config.js
```

#### 7.2 Configuração PM2:
```javascript
module.exports = {
  apps: [{
    name: 'advsmart-ia',
    script: 'npm',
    args: 'start',
    cwd: '/home/advsmart/advsmart-ia',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    watch: false,
    ignore_watch: ['node_modules', 'logs'],
    restart_delay: 4000
  }]
}
```

#### 7.3 Criar diretório de logs
```bash
mkdir -p logs
```

#### 7.4 Iniciar aplicação com PM2
```bash
# Iniciar aplicação
pm2 start ecosystem.config.js --env production

# Salvar configuração PM2
pm2 save

# Configurar PM2 para iniciar com o sistema
pm2 startup
# Execute o comando que o PM2 sugerir (geralmente com sudo)

# Verificar status
pm2 status
pm2 logs advsmart-ia
```

### Passo 8: Instalar e Configurar Nginx

#### 8.1 Instalar Nginx
```bash
sudo apt install -y nginx
```

#### 8.2 Criar configuração do site
```bash
sudo nano /etc/nginx/sites-available/advsmart-ia
```

#### 8.3 Configuração Nginx:
```nginx
server {
    listen 80;
    server_name seu-dominio.com www.seu-dominio.com;

    # Logs
    access_log /var/log/nginx/advsmart-ia.access.log;
    error_log /var/log/nginx/advsmart-ia.error.log;

    # Proxy para aplicação Node.js
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
    }

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
}
```

#### 8.4 Ativar o site
```bash
# Ativar configuração
sudo ln -s /etc/nginx/sites-available/advsmart-ia /etc/nginx/sites-enabled/

# Desativar site padrão (opcional)
sudo rm /etc/nginx/sites-enabled/default

# Testar configuração
sudo nginx -t

# Reiniciar Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

### Passo 9: Configurar SSL com Let's Encrypt

#### 9.1 Instalar Certbot
```bash
sudo apt install -y certbot python3-certbot-nginx
```

#### 9.2 Obter certificado SSL
```bash
sudo certbot --nginx -d seu-dominio.com -d www.seu-dominio.com
```

#### 9.3 Configurar renovação automática
```bash
# Testar renovação
sudo certbot renew --dry-run

# Configurar cron para renovação automática
sudo crontab -e

# Adicionar linha (executar todo dia às 2h da manhã):
0 2 * * * /usr/bin/certbot renew --quiet --post-hook "systemctl reload nginx"
```

### Passo 10: Configurar Firewall

#### 10.1 Configurar UFW (Ubuntu Firewall)
```bash
# Ativar UFW
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Permitir SSH, HTTP e HTTPS
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'

# Ativar firewall
sudo ufw --force enable

# Verificar status
sudo ufw status verbose
```

### Passo 11: Configurações de Segurança

#### 11.1 Configurar fail2ban (opcional, mas recomendado)
```bash
sudo apt install -y fail2ban

# Criar configuração personalizada
sudo nano /etc/fail2ban/jail.local
```

```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true
port = ssh
logpath = /var/log/auth.log

[nginx-http-auth]
enabled = true
filter = nginx-http-auth
logpath = /var/log/nginx/error.log

[nginx-noscript]
enabled = true
action = iptables-multiport[name=NoScript, port="http,https"]
filter = nginx-noscript
logpath = /var/log/nginx/access.log
```

```bash
# Reiniciar fail2ban
sudo systemctl restart fail2ban
sudo systemctl enable fail2ban
```

### Passo 12: Otimizações de Performance

#### 12.1 Configurar limites de sistema
```bash
sudo nano /etc/security/limits.conf

# Adicionar linhas:
advsmart soft nofile 65536
advsmart hard nofile 65536
```

#### 12.2 Otimizar PostgreSQL
```bash
sudo nano /etc/postgresql/14/main/postgresql.conf

# Ajustar conforme recursos do servidor:
shared_buffers = 256MB          # 25% da RAM
effective_cache_size = 1GB      # 75% da RAM
work_mem = 4MB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
```

```bash
# Reiniciar PostgreSQL
sudo systemctl restart postgresql
```

### Passo 13: Monitoramento e Logs

#### 13.1 Configurar logrotate
```bash
sudo nano /etc/logrotate.d/advsmart-ia
```

```
/home/advsmart/advsmart-ia/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}
```

#### 13.2 Comandos úteis de monitoramento
```bash
# Status da aplicação
pm2 status
pm2 monit

# Logs da aplicação
pm2 logs advsmart-ia
pm2 logs advsmart-ia --lines 100

# Logs do sistema
sudo journalctl -u nginx -f
sudo tail -f /var/log/postgresql/postgresql-14-main.log

# Uso de recursos
htop
df -h
free -h
```

### Passo 14: Backup Automático

#### 14.1 Script de backup
```bash
nano ~/backup-advsmart.sh
```

```bash
#!/bin/bash

# Configurações
BACKUP_DIR="/home/advsmart/backups"
DB_NAME="advsmart_ia"
DB_USER="advsmart_user"
APP_DIR="/home/advsmart/advsmart-ia"
DATE=$(date +%Y%m%d_%H%M%S)

# Criar diretório de backup
mkdir -p $BACKUP_DIR

# Backup do banco de dados
pg_dump -U $DB_USER -h localhost $DB_NAME > $BACKUP_DIR/db_backup_$DATE.sql

# Backup dos arquivos (excluindo node_modules)
tar -czf $BACKUP_DIR/app_backup_$DATE.tar.gz -C $(dirname $APP_DIR) $(basename $APP_DIR) \
    --exclude=node_modules \
    --exclude=logs \
    --exclude=.git

# Remover backups antigos (manter últimos 7 dias)
find $BACKUP_DIR -name "*.sql" -type f -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -type f -mtime +7 -delete

echo "Backup realizado com sucesso em $BACKUP_DIR"
```

```bash
# Tornar executável
chmod +x ~/backup-advsmart.sh

# Testar backup
./backup-advsmart.sh

# Configurar cron para backup diário (3h da manhã)
crontab -e

# Adicionar linha:
0 3 * * * /home/advsmart/backup-advsmart.sh >> /home/advsmart/backup.log 2>&1
```

### Passo 15: Verificação Final

#### 15.1 Checklist de verificação
```bash
# 1. Verificar serviços
sudo systemctl status postgresql
sudo systemctl status nginx
pm2 status

# 2. Verificar aplicação
curl -I http://localhost:3000
curl -I https://seu-dominio.com

# 3. Verificar logs
pm2 logs advsmart-ia --lines 20
sudo nginx -t

# 4. Verificar banco
psql -U advsmart_user -h localhost -d advsmart_ia -c "\dt"

# 5. Verificar firewall
sudo ufw status

# 6. Verificar SSL
sudo certbot certificates
```

#### 15.2 Acessar aplicação
- **URL**: https://seu-dominio.com
- **Usuário**: admin
- **Senha**: admin123

### Passo 16: Comandos de Manutenção

#### 16.1 Atualizar aplicação
```bash
cd ~/advsmart-ia

# Fazer backup antes
./backup-advsmart.sh

# Atualizar código (se usar git)
git pull

# Ou fazer upload de novos arquivos

# Instalar novas dependências
npm install

# Executar migrations se houver
npm run db:migrate

# Fazer novo build
npm run build

# Reiniciar aplicação
pm2 restart advsmart-ia
```

#### 16.2 Comandos úteis PM2
```bash
pm2 start advsmart-ia         # Iniciar
pm2 stop advsmart-ia          # Parar
pm2 restart advsmart-ia       # Reiniciar
pm2 reload advsmart-ia        # Reload (zero downtime)
pm2 delete advsmart-ia        # Remover
pm2 logs advsmart-ia          # Ver logs
pm2 monit                     # Monitor em tempo real
```

---

## 🛠️ Solução de Problemas

### Problema: Aplicação não inicia
```bash
# Verificar logs
pm2 logs advsmart-ia

# Verificar se porta está em uso
sudo netstat -tlnp | grep :3000

# Verificar variáveis de ambiente
cat .env

# Testar manualmente
npm start
```

### Problema: Erro 502 Bad Gateway
```bash
# Verificar se aplicação está rodando
pm2 status

# Verificar logs Nginx
sudo tail -f /var/log/nginx/error.log

# Testar configuração Nginx
sudo nginx -t

# Reiniciar serviços
pm2 restart advsmart-ia
sudo systemctl restart nginx
```

### Problema: Erro de conexão com banco
```bash
# Verificar se PostgreSQL está rodando
sudo systemctl status postgresql

# Testar conexão
psql -U advsmart_user -h localhost -d advsmart_ia

# Verificar logs PostgreSQL
sudo tail -f /var/log/postgresql/postgresql-14-main.log

# Reiniciar PostgreSQL
sudo systemctl restart postgresql
```

### Problema: SSL não funciona
```bash
# Verificar certificados
sudo certbot certificates

# Renovar certificados
sudo certbot renew

# Verificar configuração Nginx
sudo nginx -t

# Logs SSL
sudo tail -f /var/log/letsencrypt/letsencrypt.log
```

---

## ✅ Lista de Verificação Final

- [ ] Ubuntu Server 22.04 LTS instalado e atualizado
- [ ] Node.js 20.x instalado e funcionando
- [ ] PostgreSQL 14 instalado e configurado
- [ ] Banco de dados criado e usuário configurado
- [ ] Arquivos da aplicação enviados para servidor
- [ ] Variáveis de ambiente configuradas (arquivo .env)
- [ ] Dependências npm instaladas
- [ ] Migrations executadas
- [ ] Build da aplicação realizado
- [ ] PM2 configurado e aplicação rodando
- [ ] Nginx instalado e configurado como proxy reverso
- [ ] SSL configurado com Let's Encrypt
- [ ] Firewall (UFW) configurado
- [ ] Fail2ban configurado (opcional)
- [ ] Backup automático configurado
- [ ] Logrotate configurado
- [ ] Aplicação acessível via navegador
- [ ] Login funcionando (admin/admin123)
- [ ] Todas as funcionalidades testadas

---

## 📞 Suporte

Se encontrar problemas durante a instalação:

1. Verifique os logs detalhadamente
2. Consulte a seção de solução de problemas
3. Verifique se todos os serviços estão rodando
4. Confirme se as variáveis de ambiente estão corretas
5. Teste cada componente individualmente

**Lembre-se**: Sempre faça backup antes de qualquer alteração em produção!

---

*Última atualização: Janeiro 2025*
*Versão: 1.0 - ADVSMART IA*