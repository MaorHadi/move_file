import fs from "fs-extra";
import readline from "readline";
import path from "path";
import { CronJob } from "cron";
import 'dotenv/config';

const src = process.env.SRC;
const dest = process.env.DEST;

function move() {
  if(src && dest)
  {
    try {
    if (fs.existsSync(src) && fs.existsSync(dest)) {
      const orderRecentFiles = (src: string) => {
        return fs
          .readdirSync(src)
          .map((file: string) => ({
            file,
            stat: fs.lstatSync(path.join(src, file)),
          }))
          .filter(({ stat }) => stat.isFile())
          .sort((a:any, b:any) => b.stat.mtime - a.stat.mtime);
      };

      const getLatestFile = (src: string) => {
        const files = orderRecentFiles(src);
        return files.length ? files[0] : undefined;
      };

      const lastFile = getLatestFile(src);
      if (lastFile) {
        const srcPath = path.join(src, lastFile.file);
        const destPath = path.join(dest, lastFile.file);

        fs.moveSync(srcPath, destPath);
        console.log("Success! File moved:", lastFile.file);
      } else {
        console.log("No files found in source directory.");
      }
    } else {
      console.log("Source or destination folder does not exist.");
    }
  } catch (err) {
    console.error(err);
  }
  }
  else{
    console.log("no source/destination found")
  }
}

const job = new CronJob("0 1 * * 5", () => {
  move();
});
job.start();
console.log("started cron job");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = () => {
  rl.question("would you like to move the latest file?", (answer) => {
    if (answer === "yes") {
      move();
    }
    ask();
  });
};
ask();
