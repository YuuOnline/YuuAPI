import { Async } from "../Async";
import { DirectoryBasePaths, Files } from "../Files";


export const http = {
  getJson,
  getGitHubJson,
  downloadZipToFolder,
}


async function getJson<T = unknown>(host: string, path: string): Promise<T | undefined> {
  const id = Godot.networking.http.download.start.json(host, path);

  if (id) {
    await Async.wait(25);

    let i = 0;
    while (i < 15) {
      if (Godot.networking.http.download.status.isComplete(id)) {
        i = 16;
      }
      else {
        i++;

        await Async.wait(100);
      }
    }

    return Godot.networking.http.download.finish.json(id);
  }

  return undefined;
}


async function getGitHubJson(gitUserRepoUrl: string): Promise<GitData | undefined> {
  return getJson<GitData>('api.github.com', '/repos/' + gitUserRepoUrl + '/releases/latest');
}


/**
 * Download a zip from a url over http and save it to a folder with a given name
 * Note: slow connections will time out after 10 seconds and fail
 * @param hostURL domain to download from
 * @param pathURL on the hostURLs domain to download from
 * @param fileName to use without extension (ie. 'File_Name')
 * @param baseDirPath all files must be stored in one of these base directories
 * @param subDirPath to save the zip into
 * @returns boolean true if successful
 */
async function downloadZipToFolder(hostURL: string, pathURL: string, fileName: string, baseDirPath: DirectoryBasePaths, subDirPath: string, statusCallback: (totalBytes: number | undefined, bytesDownloaded: number) => void): Promise<boolean> {
  const id = Godot.networking.http.download.start.zip(hostURL, pathURL, fileName, Files.utils.combineBaseAndSubPaths(baseDirPath, subDirPath));

  if (id) {
    await Async.wait(50);

    let totalBytes = Godot.networking.http.download.status.totalBytes(id);

    let i = 0;
    while (i >= 0) {
      if (totalBytes === undefined) {
        totalBytes = Godot.networking.http.download.status.totalBytes(id);
      }

      let bytesDownloaded = Godot.networking.http.download.status.bytesDownloaded(id);

      if (bytesDownloaded) {
        statusCallback(totalBytes, bytesDownloaded);
      }

      if (Godot.networking.http.download.status.isComplete(id)) {
        i = -1;
      }
      else {
        i++;

        await Async.wait(200);
      }
    }

    return Godot.networking.http.download.finish.zip(id);
  }

  return false;
}


export type GitData = {
  tag_name: string,
  name: string,
  zipball_url: string,
}