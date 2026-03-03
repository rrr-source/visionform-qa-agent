<template>
  <div class="grid">
    <div class="col">
      <h2 class="h2">Step 1 — Shipping</h2>

      <label class="field">
        <span>Country</span>
        <select data-testid="checkout-country" v-model="country" @blur="touched.country = true">
          <option value="">Select</option>
          <option>USA</option>
          <option>Germany</option>
          <option>UAE</option>
        </select>
        <span v-if="touched.country && errors.country" class="err">{{ errors.country }}</span>
      </label>

      <label class="field">
        <span>Address</span>
        <input data-testid="checkout-address" v-model.trim="address" placeholder="Street, building" @blur="touched.address = true" />
        <span v-if="touched.address && errors.address" class="err">{{ errors.address }}</span>
      </label>

      <div class="row">
        <label class="field">
          <span>City</span>
          <input data-testid="checkout-city" v-model.trim="city" placeholder="City" @blur="touched.city = true" />
          <span v-if="touched.city && errors.city" class="err">{{ errors.city }}</span>
        </label>

        <label class="field">
          <span>ZIP</span>
          <input data-testid="checkout-zip" v-model.trim="zip" placeholder="ZIP" @blur="touched.zip = true" />
          <span v-if="touched.zip && errors.zip" class="err">{{ errors.zip }}</span>
        </label>
      </div>

      <label class="check">
        <input type="checkbox" v-model="sameAsBilling" />
        Billing same as shipping
      </label>
    </div>

    <div class="col">
      <h2 class="h2">Step 2 — Payment</h2>

      <label class="field">
        <span>Card</span>
        <input data-testid="checkout-card" v-model.trim="card" placeholder="4242 4242 4242 4242" @blur="touched.card = true" />
        <span v-if="touched.card && errors.card" class="err">{{ errors.card }}</span>
      </label>

      <div class="row">
        <label class="field">
          <span>Exp</span>
          <input data-testid="checkout-exp" v-model.trim="exp" placeholder="MM/YY" @blur="touched.exp = true" />
          <span v-if="touched.exp && errors.exp" class="err">{{ errors.exp }}</span>
        </label>

        <label class="field">
          <span>CVC</span>
          <input data-testid="checkout-cvc" v-model.trim="cvc" placeholder="123" @blur="touched.cvc = true" />
          <span v-if="touched.cvc && errors.cvc" class="err">{{ errors.cvc }}</span>
        </label>
      </div>

      <label class="check">
        <input data-testid="checkout-terms" type="checkbox" v-model="terms" />
        I accept Terms & Conditions
      </label>

      <!-- INTENTIONAL STATE BUG: button is enabled even when terms is false -->
      <button data-testid="checkout-pay" class="payBtn" type="button" @click="onPay">
        Pay now
      </button>

      <p v-if="paid" class="ok">Payment submitted (mock)</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';

const country = ref('');
const address = ref('');
const city = ref('');
const zip = ref('');
const sameAsBilling = ref(false);

const card = ref('');
const exp = ref('');
const cvc = ref('');
const terms = ref(false);

const paid = ref(false);

const touched = reactive({
  country: false,
  address: false,
  city: false,
  zip: false,
  card: false,
  exp: false,
  cvc: false
});

function isZip(v: string) {
  return /^[0-9]{4,10}$/.test(v);
}

function isCard(v: string) {
  return /^[0-9 ]{12,19}$/.test(v);
}

function isExp(v: string) {
  return /^(0[1-9]|1[0-2])\/\d{2}$/.test(v);
}

function isCvc(v: string) {
  return /^[0-9]{3,4}$/.test(v);
}

const errors = computed(() => {
  const e: Record<string, string> = {};

  if (!country.value) e.country = 'Country is required';
  if (!address.value) e.address = 'Address is required';
  if (!city.value) e.city = 'City is required';

  if (!zip.value) e.zip = 'ZIP is required';
  else if (!isZip(zip.value)) e.zip = 'ZIP must be 4–10 digits';

  if (!card.value) e.card = 'Card is required';
  else if (!isCard(card.value)) e.card = 'Card number looks invalid';

  if (!exp.value) e.exp = 'Exp is required';
  else if (!isExp(exp.value)) e.exp = 'Exp must be MM/YY';

  if (!cvc.value) e.cvc = 'CVC is required';
  else if (!isCvc(cvc.value)) e.cvc = 'CVC must be 3–4 digits';

  return e;
});

function onPay() {
  // show errors on attempt
  touched.country = touched.address = touched.city = touched.zip = true;
  touched.card = touched.exp = touched.cvc = true;

  if (Object.keys(errors.value).length > 0) return;

  // INTENTIONAL BUG: we do NOT check terms here (should block if !terms)
  paid.value = true;
}
</script>

<style scoped>
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.col { padding: 12px; border: 1px solid rgba(0,0,0,0.08); border-radius: 12px; }
.h2 { margin: 0 0 12px; font-size: 16px; }
.field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.field span { font-size: 12px; opacity: 0.75; }
.field input, .field select { padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.16); }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.check { display: flex; gap: 8px; align-items: center; margin: 8px 0 12px; }
.err { font-size: 12px; color: #b00020; }
.payBtn { padding: 12px 14px; border-radius: 10px; border: 0; background: #111; color: #fff; cursor: pointer; }
.ok { margin: 10px 0 0; font-size: 13px; }
</style>