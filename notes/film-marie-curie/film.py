import sys,math,time,os
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
exec(open('decor.py').read())
exec(open('plans.py').read())
