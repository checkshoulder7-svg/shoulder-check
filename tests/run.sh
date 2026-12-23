#!/bin/bash
timeout ${TMO:-100} python3 -u "$@" 2>&1 | grep --line-buffered -v -i -E "proxy|accounts.google|allowed|README|claude.ai|on their plan"
