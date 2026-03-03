<template>
  <section class="wrap">
    <FormsTabs v-model="activeTab" />

    <div class="formWrap" :data-testid="TEST_IDS.formRoot(activeTab)">
      <CheckoutForm v-if="activeTab === 'checkout'" />
      <SignupForm v-else-if="activeTab === 'signup'" />
      <ContactUsForm v-else />
    </div>
  </section>
</template>

<script setup lang="ts">
import { TEST_IDS } from '../../../../shared/contract/selectors';
import type { FormTab } from '../../../../shared/contract/run.types';

import FormsTabs from '../FormsTabs/FormsTabs.vue';
import CheckoutForm from '../../playground-forms/CheckoutForm.vue';
import SignupForm from '../../playground-forms/SignupForm.vue';
import ContactUsForm from '../../playground-forms/ContactUsForm.vue';

// ✅ activeTab теперь приходит из PlaygroundPage (по плану нужно отправлять в API)
const activeTab = defineModel<FormTab>({ required: true });
</script>

<style scoped>
.wrap { display: flex; flex-direction: column; gap: 12px; }
.formWrap { border: 1px solid rgba(0,0,0,0.12); border-radius: 12px; padding: 16px; min-height: 420px; }
</style>