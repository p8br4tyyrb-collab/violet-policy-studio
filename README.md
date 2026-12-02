# Violet Policy Studio

请帮我创建一个手机和电脑都能使用的「保险宣传图智能生成器」，并最终发布为一个可以长期访问的固定网址。

核心功能：

以我上传的紫色保险宣传图作为原始设计模板，尽可能保持原图的整体风格、比例、布局、紫色渐变表头、蓝色重点数据框和底部权益分栏，不要擅自更换模板。

所有文字都必须是真正的网页文字，不能让AI直接绘制中文。中文使用清晰的字体，保证文字、数字、标点准确，不乱码、不重叠。

页面左侧或上方为编辑区，右侧或下方为实时预览区。手机上自动适配为上下布局。

所有内容均可编辑，包括：

产品名称、宣传标题、副标题

产品特色、保障优势、利益说明

计划书数据表中的每一个字段

底部权益说明、备注及风险提示

数据表支持新增行、删除行、修改每个单元格，不能只允许修改文字。

支持保存编辑内容、重新载入，以及复制一份作为新产品模板。

点击生成后自动排版，实时更新宣传图。

支持导出高清PNG长图，支持A4打印尺寸，保证小字清晰。

页面要简洁、高级、操作简单，适合在iPhone上直接使用。

最终请完成网页开发，并部署发布，提供一个可以长期打开的固定网址。

请先搭建可运行的完整版本，不要只制作静态展示页面。所有编辑、预览、表格增删、保存和图片导出功能都必须实际可用。

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://violet-policy-studio.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/720d4f4f-5585-4a73-ac5b-9ce4128d4d26).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
