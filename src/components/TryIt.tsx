import { LiveExample } from './Workbench.tsx';

const ticket = `<div class="ticket">
  <small>تذكرة إلى عالم البرمجة</small>
  <h1>اكتب اسمك هنا</h1>
  <p>المحطة الأولى: HTML</p>
</div>

<style>
  .ticket {
    background: gold;
    color: black;
    padding: 24px;
    border-radius: 18px;
    text-align: center;
  }
</style>`;

export default function TryIt() {
  return <LiveExample engine="html" code={ticket} setup="" />;
}
