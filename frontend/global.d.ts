declare module '*.css';
declare module '*.module.css';
declare module '*.scss';
declare module '*.module.scss';
declare module '*.less';
declare module '*.module.less';
declare module '*.svg' {
  const content: string;
  export default content;
}
