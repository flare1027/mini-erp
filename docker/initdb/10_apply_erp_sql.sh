#!/bin/bash
# 컨테이너 최초 기동 시 db/*.sql을 ERP 계정으로 실행한다.
# SQL 파일은 접속 계정에 의존하지 않게 유지해서 DBeaver 등에서 수동 실행도 가능하게 한다.
# 순서: 001·002(공통 테이블) → 900_seed_base(역할·기본 메뉴) → 나머지 번호 순.
# 003 이후 파일이 900에서 넣는 역할(TB_ROLE)을 참조하므로 900을 먼저 적용해야 한다.
set -e
DIR=/opt/erp-db
FILES="$(ls $DIR/00[12]_*.sql | sort) $DIR/900_seed_base.sql $(ls $DIR/*.sql | sort | grep -vE '/(00[12]_[^/]*|900_seed_base)\.sql$')"
for f in $FILES; do
  echo ">>> applying $f"
  sqlplus -s "${APP_USER}/${APP_USER_PASSWORD}@//localhost/XEPDB1" <<SQL
WHENEVER SQLERROR EXIT SQL.SQLCODE
SET DEFINE OFF
@${f}
EXIT
SQL
done
