#!/bin/sh
set -e

./migrations up
exec ./service
