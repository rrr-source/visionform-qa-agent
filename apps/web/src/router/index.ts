import { createRouter, createWebHistory } from 'vue-router';
import LandingPage from '@/pages/LandingPage.vue';
import PlaygroundPage from '@/pages/PlaygroundPage.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'landing', component: LandingPage },
    { path: '/playground', name: 'playground', component: PlaygroundPage }
  ]
});