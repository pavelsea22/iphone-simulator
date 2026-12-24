"""Build a compact snapshot of regular-session US prices for the simulator."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
from pathlib import Path
from urllib.request import Request, urlopen
import json
import math
import time

NY = ZoneInfo('America/New_York')
SYMBOLS = 'AAPL GOOG TSLA MSFT AMZN INTC DIS NVDA ADBE SBUX'.split()


def chart(symbol, period, interval):
    for attempt in range(3):
        try:
            host = ('query1', 'query2', 'query1')[attempt]
            url = f'https://{host}.finance.yahoo.com/v8/finance/chart/{symbol}?range={period}&interval={interval}'
            req = Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; iPhoneSimulator/1.0)'})
            with urlopen(req, timeout=12) as response:
                result = json.load(response)['chart']['result'][0]
            meta = result['meta']
            if meta['symbol'] != symbol or meta['currency'] != 'USD':
                raise ValueError('Incorrect symbol or currency')
            closes = result['indicators']['quote'][0]['close']
            meta['_open'] = result['indicators']['quote'][0]['open']
            points = [[t, round(v, 2)] for t, v in zip(result['timestamp'], closes)
                      if v and v > 0 and math.isfinite(v)]
            if not points:
                raise ValueError('Missing prices')
            return meta, points
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2 + attempt)


def day(ts):
    return datetime.fromtimestamp(ts, NY).date()


def update(symbol):
    old = previous.get(symbol, {})
    try:
        meta, intra = chart(symbol, '1d', '5m')
        ts = meta['regularMarketTime']
        if ts <= old.get('time', 0):
            return old
        price = meta['regularMarketPrice']
        if not math.isfinite(price) or price <= 0 or day(intra[-1][0]) != day(ts):
            raise ValueError('Inconsistent trading session')
        daily = old.get('daily', [])
        if not daily or day(daily[-1][0]) != day(ts):
            _, daily = chart(symbol, '5y', '1d')
        daily = [p for p in daily if day(p[0]) < day(ts)]
        if len(daily) < 2:
            raise ValueError('Missing history')
        last = [ts, round(price, 2)]
        intra = [p for p in intra if p[0] < ts and day(p[0]) == day(ts)]
        return dict(time=ts, price=last[1], previous=round(meta.get('previousClose') or daily[-1][1], 2),
                    high=round(meta['regularMarketDayHigh'], 2), low=round(meta['regularMarketDayLow'], 2),
                    open=round(meta.get('regularMarketOpen') or next(v for v in meta['_open'] if v), 2),
                    intra=intra + [last], daily=daily + [last])
    except Exception as exc:
        print(symbol, exc, flush=True)
        return old


if __name__ == '__main__':
    output = Path('quotes.json')
    previous = json.loads(output.read_text()) if output.exists() else {}
    with ThreadPoolExecutor(3) as pool:
        prices = dict(zip(SYMBOLS, pool.map(update, SYMBOLS)))
    if not all(prices.values()) or (prices == previous and datetime.now(timezone.utc).timestamp() - max(v['time'] for v in prices.values()) > 4*86400):
        raise SystemExit('No complete recent snapshot')
    output.write_text(json.dumps(prices, separators=(',', ':'), allow_nan=False) + '\n')
    for symbol, item in prices.items():
        print(symbol, item['price'], datetime.fromtimestamp(item['time'], NY))
