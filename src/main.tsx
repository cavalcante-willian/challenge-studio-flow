import { mountApp } from '@/composition/mountApp';
import '@/presentation/styles/global.css';

mountApp(window, document.querySelector('#root') ?? document.body);
