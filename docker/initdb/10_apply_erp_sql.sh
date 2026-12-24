#!/bin/bash
# 컨테이너 최초 기동 시 db/*.sql을 파일명 순서대로 ERP 계정으로 실행한다.
# SQL 파일은 접속 계정에 의존하지 않게 유지해서 DBeaver 등에서 수동 실행도 가능하게 한다.
set -e
for f in $(ls /opt/erp-db/*.sql | sort); do
  echo ">>> applying $f"
  sqlplus -s "${APP_USER}/${APP_USER_PASSWORD}@//localhost/XEPDB1" <<SQL
WHENEVER SQLERROR EXIT SQL.SQLCODE
SET DEFINE OFF
@${f}
EXIT
SQL
done
