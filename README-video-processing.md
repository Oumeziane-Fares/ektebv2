# Background Video Processing System

This document explains how to set up the background video processing system for the Ekteb project. This system allows automatic video download and upload to S3 when a new project is created.

## Overview

When a user creates a new project with a video URL, the system:
1. Stores the project in the database
2. Dispatches a background job to process the video
3. The job downloads the video and uploads it to S3
4. The job updates the project with the S3 video URL

## Requirements

- PHP 8.x
- MySQL/MariaDB
- Composer
- Supervisor (process manager)
- AWS S3 credentials properly configured

## Installation

### 1. Install Supervisor

**Ubuntu/Debian:**
```bash
sudo apt-get install supervisor
```


### 2. Configure the Queue in Laravel

Add to your `.env` file:
```
QUEUE_CONNECTION=database
```

### 3. Run Database Migrations

```bash
php artisan migrate
```

If the jobs table is missing, create it:
```bash
php artisan queue:table
php artisan migrate
```

## Configuration

### 1. Create Supervisor Configuration

Create a configuration file for your environment:

**Ubuntu/Debian:**
Create a file at `/etc/supervisor/conf.d/ekteb-queue.conf`:

```ini
[program:ekteb-queue]
process_name=%(program_name)s_%(process_num)02d
command=php /path/to/your/project/artisan queue:work --sleep=3 --tries=3
autostart=true
autorestart=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=/path/to/your/project/storage/logs/worker.log
stopwaitsecs=3600
```


Make sure to replace paths and usernames with your actual values.

### 2. Prepare Log File

```bash
mkdir -p storage/logs
touch storage/logs/worker.log
chmod 666 storage/logs/worker.log
```

### 3. Start Supervisor

**Ubuntu/Debian:**
```bash
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start "ekteb-queue:*"
```


## Monitoring

Check status of queue workers:
```bash
supervisorctl status
```

View worker logs:
```bash
tail -f storage/logs/worker.log
```

Restart workers:
```bash
supervisorctl restart "ekteb-queue:*"
```

## Troubleshooting

If workers are not starting:
- Check that the PHP path is correct
- Verify the artisan path is correct
- Ensure proper permissions on log files
- Check supervisor logs: `/var/log/supervisor/supervisord.log` (Ubuntu) or `/opt/homebrew/var/log/supervisord.log` (macOS)

For development without Supervisor:
```bash
php artisan queue:work --tries=3
```