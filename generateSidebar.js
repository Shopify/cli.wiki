#!/usr/bin/env node

const glob = require('fast-glob')
const {writeFile} = require('node:fs')

async function generateSidebar() {
  const entries = await glob(['./(Contributors|Decision-Record|Kit)*.md'])
  const files = {
    'Contributors': [],
    'Kit': [],
    'Decision Record': [],
  }
  entries.forEach((entry) => {
    const [_, category, pageTitle] = entry.match(/(Contributors|Decision-Record|Kit):-(.*).md/)
    files[spaced(category)].push(pageTitle)
  })
  let outString = `<img src="https://github.com/Shopify/shopify-cli/raw/main/assets/logo.png" alt="Shopify logo" width="150">

# Shopify CLI wiki

`
  for (const [category, pageTitles] of Object.entries(files)) {
    outString += `* ${category}\n`
    const subcats = {}
    pageTitles.forEach((pageTitle) => {
      if (pageTitle.split(':-').length > 1) {
        const [_, subcat, actualPagetitle] = pageTitle.match(/(.*?):-(.*)/)
        if (!subcats[subcat]) subcats[subcat] = []
        subcats[subcat].push(actualPagetitle)
      } else {
        outString += `  * [${spaced(pageTitle)}](./${dashed(category)}:-${pageTitle})\n`
      }
    })
    for (const [subcategory, pageTitles] of Object.entries(subcats)) {
      outString += `  * ${subcategory}\n`
      pageTitles.forEach((pageTitle) => {
        outString += `    * [${spaced(pageTitle)}](./${dashed(category)}:-${dashed(subcategory)}:-${pageTitle})\n`
      })
    }
  }
  await writeFile('./_Sidebar.md', outString, err => {
    if (err) {
      console.error(err)
      return
    }
  })
}

function spaced(str) {
  return str.replace(/-/g, ' ')
}

function dashed(str) {
  return str.replace(/ /g, '-')
}

generateSidebar()
