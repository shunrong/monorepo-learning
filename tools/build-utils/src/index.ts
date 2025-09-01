import fs from 'fs-extra';
import path from 'path';
import { glob } from 'glob';

/**
 * 清理构建目录
 */
export async function cleanDist(projectRoot: string): Promise<void> {
  const distDirs = await glob('**/dist', {
    cwd: projectRoot,
    ignore: ['node_modules/**'],
  });
  
  for (const distDir of distDirs) {
    await fs.remove(path.join(projectRoot, distDir));
    console.log(`🧹 Cleaned: ${distDir}`);
  }
}

/**
 * 复制静态资源
 */
export async function copyAssets(
  fromPattern: string,
  toDir: string
): Promise<void> {
  const files = await glob(fromPattern);
  
  for (const file of files) {
    const destFile = path.join(toDir, path.basename(file));
    await fs.copy(file, destFile);
    console.log(`📁 Copied: ${file} → ${destFile}`);
  }
}

/**
 * 生成包信息
 */
export interface PackageInfo {
  name: string;
  version: string;
  path: string;
  isPrivate: boolean;
}

export async function getPackageInfo(rootDir: string): Promise<PackageInfo[]> {
  const packageJsonFiles = await glob('**/package.json', {
    cwd: rootDir,
    ignore: ['node_modules/**'],
  });
  
  const packages: PackageInfo[] = [];
  
  for (const pkgFile of packageJsonFiles) {
    const fullPath = path.join(rootDir, pkgFile);
    const pkg = await fs.readJson(fullPath);
    
    packages.push({
      name: pkg.name,
      version: pkg.version,
      path: path.dirname(fullPath),
      isPrivate: pkg.private || false,
    });
  }
  
  return packages;
}

/**
 * 验证包依赖关系
 */
export async function validateDependencies(rootDir: string): Promise<void> {
  const packages = await getPackageInfo(rootDir);
  const packageNames = new Set(packages.map(pkg => pkg.name));
  
  for (const pkg of packages) {
    const pkgJson = await fs.readJson(path.join(pkg.path, 'package.json'));
    const deps = {
      ...pkgJson.dependencies,
      ...pkgJson.devDependencies,
    };
    
    for (const [depName, depVersion] of Object.entries(deps)) {
      if (packageNames.has(depName) && depVersion !== 'workspace:*') {
        console.warn(`⚠️  ${pkg.name} should use "workspace:*" for ${depName}`);
      }
    }
  }
}
