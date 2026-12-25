# a phone's connection that can be cut: line.py PORT -> forwards to 8787. Files /tmp/line-PORT hold "ok", "cut" (dropped, and nothing gets through) or "dead" (looks connected, but nothing moves)
import asyncio, sys
P=int(sys.argv[1]); F=f'/tmp/line-{P}'; open(F,'w').write('ok'); live=set()
mode=lambda: open(F).read().strip()
async def pump(r,w):
    try:
        while d:=await r.read(65536):
            while mode()=='dead': await asyncio.sleep(.2)
            w.write(d); await w.drain()
    except Exception: pass
    finally:
        try: w.close()
        except Exception: pass
async def got(r,w):
    if mode()!='ok': return w.close()
    try: R,W=await asyncio.open_connection('127.0.0.1',8787)
    except Exception: return w.close()
    live.update((w,W)); await asyncio.gather(pump(r,W),pump(R,w)); live.difference_update((w,W))
async def cutter():
    while True:
        await asyncio.sleep(.1)
        if mode()=='cut':
            for w in list(live):
                try: w.transport.abort()
                except Exception: pass
            live.clear()
async def main(): asyncio.ensure_future(cutter()); await (await asyncio.start_server(got,'127.0.0.1',P)).serve_forever()
asyncio.run(main())
