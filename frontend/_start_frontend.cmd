@echo off
set SECURITYSCANNER_BACKEND_URL=http://127.0.0.1:8000
set NEXT_PUBLIC_API_URL=
"C:\Program Files\nodejs\npm.cmd" run dev > ..\.tmp_frontend_5000.out.log 2> ..\.tmp_frontend_5000.err.log
