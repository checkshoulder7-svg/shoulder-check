def tapmain(g):
    try: tapone(g)
    except Exception: pass # the button went away under the finger; the next go finds the new one
def tapone(g):
    for a in ['no','.sheet settle','settle','collect','buy','skip','roll','end','nobid','lots']:
        if a=='lots':
            if not g.query_selector('[data-a=fold]'): return
            g.click('#card [data-a=lots]',timeout=900)
            for _ in range(12):
                e=g.query_selector('.sheet [data-a=mort]:not([disabled]),.sheet [data-a=sell]:not([disabled])')
                if not e or g.query_selector('.sheet [data-a=settle]'): break
                e.click(timeout=900); g.wait_for_timeout(250)
            if not g.query_selector('.sheet [data-a=settle]'):
                g.wait_for_timeout(420); g.click('.sheet [data-a=shut]',timeout=900); g.wait_for_timeout(420); g.click('[data-a=fold]',timeout=900); g.wait_for_timeout(420); g.click('[data-a=fold-now]',timeout=900)
            return
        e=g.query_selector(f'.sheet [data-a=settle]' if a[0]=='.' else f'[data-a={a}]:not([disabled])')
        if e:
            try: e.click(timeout=400)
            except Exception: pass
            return
