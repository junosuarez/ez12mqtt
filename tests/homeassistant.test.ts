import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { discoveryMessages, sum } from '../src/homeassistant.ts';

describe('discovery — totals survive a night of nulls', () => {
  const messages = discoveryMessages({ baseTopic: 'ez12mqtt', discoveryPrefix: 'homeassistant', address: 'inv', deviceId: 'E28000000238', name: 'inv', limits: null });
  const template = (key: string) => messages.find((m) => m.payload.unique_id === `E28000000238_${key}`)!.payload.value_template;

  it('adds the channels only when both are numbers, else renders None (unknown)', () => {
    // null + null threw in HA's template engine on every status message while the inverter slept (~28k warnings a week).
    assert.equal(template('totalPower_W'), sum('channel1Power_W', 'channel2Power_W'));
    assert.equal(template('totalEnergySinceStartup_kWh'), sum('channel1EnergySinceStartup_kWh', 'channel2EnergySinceStartup_kWh'));
    assert.equal(sum('a', 'b'), '{% if value_json.a is number and value_json.b is number %}{{ value_json.a + value_json.b }}{% else %}None{% endif %}');
  });
});
